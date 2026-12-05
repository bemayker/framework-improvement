"""Unit tests for the version service (backend/app/services/version_service.py)."""

from importlib.metadata import PackageNotFoundError

import pytest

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


FULL_SHA = "4c9353034c00befc2248253cd0a797b6b10e7dbb"


def test_get_build_commit_returns_unknown_when_unset(monkeypatch):
    """Unset path: no BUILD_COMMIT yields the sentinel."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert version_service.get_build_commit() == "unknown"


@pytest.mark.parametrize("blank", ["", "   ", "\t\n"])
def test_get_build_commit_returns_unknown_when_blank(monkeypatch, blank):
    """Edge case: an empty or whitespace-only value counts as unset."""
    monkeypatch.setenv("BUILD_COMMIT", blank)

    assert version_service.get_build_commit() == "unknown"


def test_get_build_commit_strips_surrounding_whitespace(monkeypatch):
    """Edge case: padding is removed before the length rule applies."""
    monkeypatch.setenv("BUILD_COMMIT", f"  {FULL_SHA}\n")

    assert version_service.get_build_commit() == FULL_SHA[:12]


def test_get_build_commit_truncates_to_first_12_characters(monkeypatch):
    """Set path: a 40-character sha is cut to its first 12 characters."""
    monkeypatch.setenv("BUILD_COMMIT", FULL_SHA)

    assert version_service.get_build_commit() == "4c9353034c00"


def test_get_build_commit_returns_exactly_12_characters_unchanged(monkeypatch):
    """Boundary: a 12-character value is returned as given."""
    monkeypatch.setenv("BUILD_COMMIT", "abcdef123456")

    assert version_service.get_build_commit() == "abcdef123456"


def test_get_build_commit_returns_shorter_value_unchanged(monkeypatch):
    """Edge case: a value under 12 characters is not padded or altered."""
    monkeypatch.setenv("BUILD_COMMIT", "abc1234")

    assert version_service.get_build_commit() == "abc1234"
