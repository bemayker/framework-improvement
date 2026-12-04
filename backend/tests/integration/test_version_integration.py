"""Integration tests for GET /api/version (TEST-05, TEST-09), full HTTP request/response cycle."""

import tomllib
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app

PYPROJECT_PATH = Path(__file__).resolve().parents[2] / "pyproject.toml"
FULL_SHA = "6a8a8182c0ffee1234567890abcdef1234567890"


def _expected_version() -> str:
    with PYPROJECT_PATH.open("rb") as f:
        data = tomllib.load(f)
    return data["project"]["version"]


def test_get_version_returns_200_with_version_from_pyproject(client: TestClient):
    """TEST-05 criterion 1: the endpoint still reports the real pyproject.toml version."""
    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["version"] == _expected_version()


def test_get_version_returns_200_with_version_and_commit(client: TestClient):
    """TEST-09 criterion 1: 200 with exactly two string fields, version and commit."""
    response = client.get("/api/version")

    body = response.json()
    assert response.status_code == 200
    assert set(body) == {"version", "commit"}
    assert isinstance(body["version"], str)
    assert isinstance(body["commit"], str)


def test_get_version_answers_when_database_url_is_unset(monkeypatch):
    """TEST-05 criterion 3: no database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["version"] == _expected_version()


def test_get_version_reports_build_commit_from_environment(client: TestClient, monkeypatch):
    """TEST-09 criterion 2: the router passes the BUILD_COMMIT value through."""
    monkeypatch.setenv("BUILD_COMMIT", "abc123")

    response = client.get("/api/version")

    assert response.json() == {"version": _expected_version(), "commit": "abc123"}


def test_get_version_reports_unknown_commit_when_build_commit_unset(client: TestClient, monkeypatch):
    """TEST-09 criterion 4: the unset path reports "unknown"."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    response = client.get("/api/version")

    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_get_version_truncates_40_character_commit_to_12(client: TestClient, monkeypatch):
    """TEST-09 criterion 5: a full sha comes back as its first 12 characters."""
    monkeypatch.setenv("BUILD_COMMIT", FULL_SHA)

    response = client.get("/api/version")

    assert response.json()["commit"] == FULL_SHA[:12] == "6a8a8182c0ff"


def test_get_version_response_schema_is_version_response(client: TestClient):
    """TEST-09 criterion 3: OpenAPI publishes VersionResponse with both required strings."""
    openapi = client.get("/openapi.json").json()

    operation = openapi["paths"]["/api/version"]["get"]
    schema_ref = operation["responses"]["200"]["content"]["application/json"]["schema"]["$ref"]
    schema = openapi["components"]["schemas"]["VersionResponse"]

    assert schema_ref.endswith("/VersionResponse")
    assert schema["properties"]["version"]["type"] == "string"
    assert schema["properties"]["commit"]["type"] == "string"
    assert set(schema["required"]) == {"version", "commit"}


def test_post_version_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/version")

    assert response.status_code == 405
