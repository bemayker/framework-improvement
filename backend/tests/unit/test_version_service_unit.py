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


def test_get_build_commit_returns_env_value_when_set(monkeypatch):
    """Happy path: a short BUILD_COMMIT is returned unchanged."""
    monkeypatch.setenv("BUILD_COMMIT", "abc123")

    assert version_service.get_build_commit() == "abc123"


def test_get_build_commit_returns_unknown_when_unset(monkeypatch):
    """Unset BUILD_COMMIT yields the sentinel."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert version_service.get_build_commit() == version_service.UNKNOWN_COMMIT == "unknown"


def test_get_build_commit_truncates_full_sha_to_12_characters(monkeypatch):
    """Criterion 5: a 40-character sha is cut to its first 12."""
    full_sha = "6a8a8182c0ffee1234567890abcdef1234567890"
    monkeypatch.setenv("BUILD_COMMIT", full_sha)

    assert version_service.get_build_commit() == "6a8a8182c0ff"
    assert version_service.BUILD_COMMIT_LENGTH == 12


def test_get_build_commit_keeps_exactly_12_characters(monkeypatch):
    """Boundary: exactly 12 characters is returned unchanged."""
    monkeypatch.setenv("BUILD_COMMIT", "123456789abc")

    assert version_service.get_build_commit() == "123456789abc"


@pytest.mark.parametrize("blank", ["", "   "])
def test_get_build_commit_treats_blank_as_unset(monkeypatch, blank):
    """A blank or whitespace-only value counts as unset."""
    monkeypatch.setenv("BUILD_COMMIT", blank)

    assert version_service.get_build_commit() == version_service.UNKNOWN_COMMIT


def test_get_build_commit_strips_surrounding_whitespace(monkeypatch):
    """Whitespace is stripped before the length check."""
    monkeypatch.setenv("BUILD_COMMIT", "  abc123  ")

    assert version_service.get_build_commit() == "abc123"
