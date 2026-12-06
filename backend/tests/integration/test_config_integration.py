"""Integration tests for CORS origin configuration (BUG-02), through the real middleware."""

from fastapi.testclient import TestClient

from app.main import create_app

BROWSER_ORIGIN = "http://localhost:5183"


def _allowed_origin_for(monkeypatch, cors_origins: str, origin: str) -> str | None:
    monkeypatch.setenv("CORS_ORIGINS", cors_origins)
    monkeypatch.delenv("DATABASE_URL", raising=False)

    client = TestClient(create_app())
    response = client.get("/api/version", headers={"Origin": origin})

    assert response.status_code == 200
    return response.headers.get("access-control-allow-origin")


def test_cors_origin_with_trailing_slash_matches_browser_origin(monkeypatch):
    """Criterion 1: a configured trailing slash must not block the browser's Origin."""
    allowed = _allowed_origin_for(monkeypatch, "http://localhost:5183/", BROWSER_ORIGIN)

    assert allowed == BROWSER_ORIGIN


def test_cors_second_entry_with_trailing_slash_matches_browser_origin(monkeypatch):
    """Edge case: the slash is stripped from every entry, not only a single one."""
    allowed = _allowed_origin_for(
        monkeypatch, "https://other.example, http://localhost:5183/", BROWSER_ORIGIN
    )

    assert allowed == BROWSER_ORIGIN
