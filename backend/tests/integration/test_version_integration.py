"""Integration tests for GET /api/version (TEST-05, commit field TEST-09), full HTTP cycle."""

import tomllib
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app

PYPROJECT_PATH = Path(__file__).resolve().parents[2] / "pyproject.toml"
FULL_SHA = "1b2117a2a35e0a2cafb6223fdbed8c26b06a9673"


def _expected_version() -> str:
    with PYPROJECT_PATH.open("rb") as f:
        data = tomllib.load(f)
    return data["project"]["version"]


def test_get_version_returns_200_with_version_and_commit_fields(
    client: TestClient, monkeypatch
):
    """Criterion 1: the endpoint reports the pyproject.toml version and a commit."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_get_version_answers_when_database_url_is_unset(monkeypatch):
    """Criterion 3: no database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/version")

    assert response.status_code == 200
    assert response.json() == {"version": _expected_version(), "commit": "unknown"}


def test_get_version_reports_build_commit_when_set(client: TestClient, monkeypatch):
    """Criterion 4, set path: BUILD_COMMIT reaches the response body."""
    monkeypatch.setenv("BUILD_COMMIT", "abc1234")

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["commit"] == "abc1234"


def test_get_version_reports_unknown_commit_when_unset(client: TestClient, monkeypatch):
    """Criterion 4, unset path: the default is "unknown"."""
    monkeypatch.delenv("BUILD_COMMIT", raising=False)

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["commit"] == "unknown"


def test_get_version_truncates_full_sha_to_twelve_characters(
    client: TestClient, monkeypatch
):
    """A full 40-character sha, as CI passes it, is reported as its first 12."""
    monkeypatch.setenv("BUILD_COMMIT", FULL_SHA)

    response = client.get("/api/version")

    assert response.status_code == 200
    assert response.json()["commit"] == FULL_SHA[:12]


def test_openapi_version_response_schema_has_version_and_commit(client: TestClient):
    """Criterion 3: the published schema is VersionResponse with two string fields."""
    schema = client.get("/openapi.json").json()
    operation = schema["paths"]["/api/version"]["get"]
    ref = operation["responses"]["200"]["content"]["application/json"]["schema"]["$ref"]

    assert ref.endswith("/VersionResponse")
    properties = schema["components"]["schemas"]["VersionResponse"]["properties"]
    assert properties["version"]["type"] == "string"
    assert properties["commit"]["type"] == "string"


def test_post_version_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/version")

    assert response.status_code == 405
