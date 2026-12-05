"""Integration tests for GET /api/version (TEST-05), full HTTP request/response cycle."""

import tomllib
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app

PYPROJECT_PATH = Path(__file__).resolve().parents[2] / "pyproject.toml"


def _expected_version() -> str:
    with PYPROJECT_PATH.open("rb") as f:
        data = tomllib.load(f)
    return data["project"]["version"]


def test_get_version_returns_200_with_version_and_commit(
    client: TestClient, monkeypatch
):
    """Criterion 1: the endpoint reports the pyproject.toml version and a commit."""
    monkeypatch.setenv("BUILD_COMMIT", "abc1234")

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "abc1234"}


def test_get_version_reports_build_commit_from_environment(
    client: TestClient, monkeypatch
):
    """Criterion 2: commit is the BUILD_COMMIT environment value."""
    monkeypatch.setenv("BUILD_COMMIT", "deadbeef")

    assert client.get("/api/version").json()["commit"] == "deadbeef"


def test_get_version_truncates_full_sha_commit_to_twelve_characters(
    client: TestClient, monkeypatch
):
    """Criterion 2: a 40-character sha is reported as its first 12 characters."""
    monkeypatch.setenv("BUILD_COMMIT", "3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8")

    assert client.get("/api/version").json()["commit"] == "3f9c2ab71d04"


def test_get_version_reports_unknown_commit_when_build_commit_unset(
    client: TestClient, monkeypatch
):
    """Criterion 4: the unset path reports the default."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    assert client.get("/api/version").json()["commit"] == "unknown"


def test_get_version_answers_when_database_url_is_unset(monkeypatch):
    """Criterion 3: no database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_post_version_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/version")

    assert response.status_code == 405
