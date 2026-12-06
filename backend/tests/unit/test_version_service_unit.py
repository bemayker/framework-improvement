"""Unit tests for the version service (backend/app/services/version_service.py)."""

from importlib.metadata import PackageNotFoundError

from app.services import version_service


def test_get_app_version_returns_installed_distribution_version(monkeypatch):
    """Happy path: the resolved metadata value is returned verbatim."""
    monkeypatch.setattr(version_service, "version", lambda name: "9.9.9")

    assert version_service.get_app_version() == "9.9.9"


def test_get_app_version_queries_the_project_distribution_name(monkeypatch):
    """Edge case: the lookup targets the pyproject.toml distribution name,
    not the `app` package name (the mistake that only fails in a real install).
    """
    queried_names: list[str] = []

    def fake_version(name: str) -> str:
        queried_names.append(name)
        return "0.1.0"

    monkeypatch.setattr(version_service, "version", fake_version)

    version_service.get_app_version()

    assert queried_names == [version_service.DISTRIBUTION_NAME]
    assert version_service.DISTRIBUTION_NAME == "task-notes-backend"


def test_get_app_version_returns_unknown_when_distribution_not_installed(monkeypatch):
    """Error case: a missing distribution yields the sentinel, never a raise."""

    def raise_not_found(name: str) -> str:
        raise PackageNotFoundError(name)

    monkeypatch.setattr(version_service, "version", raise_not_found)

    assert version_service.get_app_version() == version_service.UNKNOWN_VERSION


def test_get_build_commit_returns_first_12_characters_of_a_full_sha(monkeypatch):
    """A 40-character sha (what CI passes) is cut to its first 12 characters."""
    full_sha = "3f2a9c1d4e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c"
    monkeypatch.setenv("BUILD_COMMIT", full_sha)

    assert version_service.BUILD_COMMIT_LENGTH == 12
    assert version_service.get_build_commit() == "3f2a9c1d4e5b"


def test_get_build_commit_returns_exactly_12_characters_unchanged(monkeypatch):
    """Boundary: a value of exactly 12 characters is returned as is."""
    monkeypatch.setenv("BUILD_COMMIT", "abcdef012345")

    assert version_service.get_build_commit() == "abcdef012345"


def test_get_build_commit_returns_shorter_value_unchanged(monkeypatch):
    """A value shorter than 12 characters is not padded or altered."""
    monkeypatch.setenv("BUILD_COMMIT", "abc123")

    assert version_service.get_build_commit() == "abc123"


def test_get_build_commit_returns_unknown_when_unset(monkeypatch):
    """Error case: no BUILD_COMMIT yields the default, never a raise."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert version_service.get_build_commit() == "unknown"
