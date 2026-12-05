"""Integration test for the CORS wiring in `create_app()` (BUG-02).

Observed at the HTTP layer through the app's real middleware stack: a trailing
slash in CORS_ORIGINS must not stop the browser's slash-less Origin matching.
`/api/version` needs no database.
"""

from fastapi.testclient import TestClient

from app.main import create_app


def test_cors_origin_configured_with_trailing_slash_allows_slashless_browser_origin(monkeypatch):
    """The browser sends `Origin: http://localhost:5183`; a configured trailing slash must still match."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")
    monkeypatch.delenv("DATABASE_URL", raising=False)

    with TestClient(create_app()) as client:
        response = client.get("/api/version", headers={"Origin": "http://localhost:5183"})

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5183"
