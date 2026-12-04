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


def test_get_build_commit_returns_value_when_set(monkeypatch):
    """Happy path: a short BUILD_COMMIT is returned unchanged."""
    monkeypatch.setenv("BUILD_COMMIT", "abc1234")

    assert version_service.get_build_commit() == "abc1234"


def test_get_build_commit_returns_unknown_when_unset(monkeypatch):
    """Unset BUILD_COMMIT reports the documented default."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert version_service.get_build_commit() == "unknown"


def test_get_build_commit_returns_unknown_when_blank(monkeypatch):
    """Error case: a whitespace-only value is treated as unset."""
    monkeypatch.setenv("BUILD_COMMIT", "   ")

    assert version_service.get_build_commit() == "unknown"


def test_get_build_commit_keeps_value_of_exactly_twelve_characters(monkeypatch):
    """Boundary: 12 characters is not truncated."""
    monkeypatch.setenv("BUILD_COMMIT", "a" * 12)

    assert version_service.get_build_commit() == "a" * 12


def test_get_build_commit_truncates_value_longer_than_twelve_characters(monkeypatch):
    """Boundary: 13 characters and a full 40-character sha keep only the first 12."""
    monkeypatch.setenv("BUILD_COMMIT", "0123456789abc")
    assert version_service.get_build_commit() == "0123456789ab"

    full_sha = "1b2117a2a35e0a2cafb6223fdbed8c26b06a9673"
    monkeypatch.setenv("BUILD_COMMIT", full_sha)
    assert version_service.get_build_commit() == full_sha[:12]


def test_get_app_version_returns_unknown_when_distribution_not_installed(monkeypatch):
    """Error case: a missing distribution yields the sentinel, never a raise."""

    def raise_not_found(name: str) -> str:
        raise PackageNotFoundError(name)

    monkeypatch.setattr(version_service, "version", raise_not_found)

    assert version_service.get_app_version() == version_service.UNKNOWN_VERSION
