"""Integration tests for CORS origin handling (BUG-02), full HTTP request/response cycle."""

from fastapi.testclient import TestClient

from app.main import create_app

BROWSER_ORIGIN = "http://localhost:5183"


def _allow_origin_header(origin: str) -> str | None:
    app = create_app()
    with TestClient(app) as client:
        response = client.get("/api/version", headers={"Origin": origin})
    return response.headers.get("access-control-allow-origin")


def test_cors_allows_origin_configured_with_trailing_slash(monkeypatch):
    """Criterion 1: a trailing-slash CORS_ORIGINS entry matches the browser's origin."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")

    assert _allow_origin_header(BROWSER_ORIGIN) == BROWSER_ORIGIN


def test_cors_allows_default_origin_when_cors_origins_is_unset(monkeypatch):
    """Criterion 3: with CORS_ORIGINS unset the default origin is still allowed."""
    monkeypatch.delenv("CORS_ORIGINS", raising=False)

    assert _allow_origin_header(BROWSER_ORIGIN) == BROWSER_ORIGIN
