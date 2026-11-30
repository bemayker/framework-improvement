"""Integration tests for the CORS wiring (settings -> CORSMiddleware -> response).

BUG-02: an origin configured with a trailing slash never matched the browser's
`Origin` header, so no `Access-Control-Allow-Origin` was sent. These tests go
through the real app and a real HTTP request cycle. `/api/version` needs no
database, and the client is not used as a context manager so the lifespan
(which would reach for the database) never runs.
"""

from fastapi.testclient import TestClient

from app.main import create_app

BROWSER_ORIGIN = "http://localhost:5183"


def _get_version_with_origin(origin: str):
    client = TestClient(create_app())
    return client.get("/api/version", headers={"Origin": origin})


def test_cors_origin_configured_with_trailing_slash_matches_browser_origin(monkeypatch):
    """Defect reproduction: the slash-terminated entry must allow the bare origin."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")

    response = _get_version_with_origin(BROWSER_ORIGIN)

    assert response.headers.get("access-control-allow-origin") == BROWSER_ORIGIN


def test_cors_unlisted_origin_gets_no_allow_origin_header(monkeypatch):
    """Edge case: normalising the configured value does not open the door to others."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")

    response = _get_version_with_origin("http://evil.example")

    assert "access-control-allow-origin" not in response.headers
