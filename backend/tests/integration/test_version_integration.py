"""Integration tests for GET /api/version (TEST-05, TEST-09), full HTTP request/response cycle."""

import tomllib
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app

PYPROJECT_PATH = Path(__file__).resolve().parents[2] / "pyproject.toml"
FULL_SHA = "0123456789abcdef0123456789abcdef01234567"


def _expected_version() -> str:
    with PYPROJECT_PATH.open("rb") as f:
        data = tomllib.load(f)
    return data["project"]["version"]


@pytest.fixture(autouse=True)
def _no_build_commit(monkeypatch):
    """CI may set BUILD_COMMIT; tests that need it set it themselves."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)


def test_get_version_returns_200_with_version_from_pyproject(client: TestClient):
    """Criterion 1: the endpoint reports the real pyproject.toml version and a commit."""
    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_get_version_reports_build_commit_when_set(client: TestClient, monkeypatch):
    """Criteria 4 and 5: BUILD_COMMIT reaches the response, cut to its first 12 characters."""
    monkeypatch.setenv("BUILD_COMMIT", FULL_SHA)

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": FULL_SHA[:12]}


def test_get_version_reports_unknown_commit_when_unset(client: TestClient):
    """Criterion 4: with BUILD_COMMIT unset the commit is `unknown`."""
    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["commit"] == "unknown"


def test_openapi_declares_version_response_with_commit(client: TestClient):
    """Criterion 3: the body is the VersionResponse schema, with version and commit strings."""
    spec = client.get("/openapi.json").json()

    schema = spec["components"]["schemas"]["VersionResponse"]
    assert schema["properties"]["version"]["type"] == "string"
    assert schema["properties"]["commit"]["type"] == "string"
    assert set(schema["required"]) == {"version", "commit"}


def test_get_version_answers_when_database_url_is_unset(monkeypatch):
    """TEST-05 edge case: no database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_post_version_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/version")

    assert response.status_code == 405
