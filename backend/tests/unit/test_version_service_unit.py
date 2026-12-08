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


def test_get_build_commit_returns_unknown_when_env_unset(monkeypatch):
    """Unset BUILD_COMMIT yields the default sentinel."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert version_service.get_build_commit() == "unknown"


def test_get_build_commit_returns_unknown_when_env_blank(monkeypatch):
    """A blank or whitespace-only BUILD_COMMIT is treated as unset."""
    monkeypatch.setenv("BUILD_COMMIT", "   ")

    assert version_service.get_build_commit() == "unknown"


def test_get_build_commit_returns_short_value_verbatim(monkeypatch):
    """A value under 12 characters is returned unchanged."""
    monkeypatch.setenv("BUILD_COMMIT", "abc1234")

    assert version_service.get_build_commit() == "abc1234"


def test_get_build_commit_keeps_exactly_12_characters(monkeypatch):
    """Boundary: a 12-character value is not cut."""
    monkeypatch.setenv("BUILD_COMMIT", "3f9c2a7be41d")

    assert version_service.get_build_commit() == "3f9c2a7be41d"


def test_get_build_commit_truncates_full_sha_to_12_characters(monkeypatch):
    """A 40-character sha is cut to its first 12 characters."""
    monkeypatch.setenv("BUILD_COMMIT", "3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a")

    assert version_service.get_build_commit() == "3f9c2a7be41d"
