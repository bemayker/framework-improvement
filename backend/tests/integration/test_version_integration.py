"""Integration tests for GET /api/version (TEST-05, TEST-09), full HTTP request/response cycle."""

import tomllib
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app

PYPROJECT_PATH = Path(__file__).resolve().parents[2] / "pyproject.toml"
FULL_SHA = "9e3cd03293f41987350d1d391729430cb501d4aa"


def _expected_version() -> str:
    with PYPROJECT_PATH.open("rb") as f:
        data = tomllib.load(f)
    return data["project"]["version"]


def _get_version_body(monkeypatch, build_commit: str | None) -> dict:
    """Request /api/version from a fresh app with BUILD_COMMIT set, or unset when None."""
    if build_commit is None:
        monkeypatch.delenv("BUILD_COMMIT", raising=False)
    else:
        monkeypatch.setenv("BUILD_COMMIT", build_commit)

    with TestClient(create_app()) as fresh_client:
        response = fresh_client.get("/api/version")

    assert response.status_code == 200
    return response.json()


def test_get_version_returns_200_with_version_and_commit(monkeypatch):
    """Criterion 1: the endpoint reports the pyproject.toml version and a string commit."""
    body = _get_version_body(monkeypatch, "abc1234")

    assert body == {"version": _expected_version(), "commit": "abc1234"}
    assert isinstance(body["commit"], str)


def test_get_version_answers_when_database_url_is_unset(monkeypatch):
    """Criterion 3: no database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    body = _get_version_body(monkeypatch, None)

    assert body == {"version": _expected_version(), "commit": "unknown"}


def test_get_version_reports_build_commit_when_set(monkeypatch):
    """Criterion 2: a BUILD_COMMIT of 12 characters or fewer is reported unchanged."""
    assert _get_version_body(monkeypatch, "abc1234")["commit"] == "abc1234"


def test_get_version_truncates_full_sha_to_twelve_characters(monkeypatch):
    """Criterion 2: a 40-character sha is reported as its first 12 characters."""
    assert _get_version_body(monkeypatch, FULL_SHA)["commit"] == "9e3cd03293f4"


def test_get_version_reports_unknown_commit_when_unset(monkeypatch):
    """Criterion 4: with BUILD_COMMIT unset the commit is the documented default."""
    assert _get_version_body(monkeypatch, None)["commit"] == "unknown"


def test_get_version_openapi_declares_version_response_schema():
    """Criterion 3: the 200 response is the VersionResponse schema with both fields."""
    with TestClient(create_app()) as fresh_client:
        spec = fresh_client.get("/openapi.json").json()

    ref = spec["paths"]["/api/version"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]["$ref"]
    schema = spec["components"]["schemas"][ref.rsplit("/", 1)[-1]]

    assert ref.endswith("/VersionResponse")
    assert set(schema["properties"]) == {"version", "commit"}
    assert set(schema["required"]) == {"version", "commit"}


def test_post_version_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/version")

    assert response.status_code == 405
