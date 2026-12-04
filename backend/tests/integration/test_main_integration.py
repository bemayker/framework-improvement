"""Integration test for the CORS wiring in `create_app()` (BUG-02).

Goes through the app's own middleware stack with a real HTTP-shaped request.
The version endpoint needs no database, and the client is used without a
context manager so the startup lifespan (schema initialisation) never runs.
"""

from fastapi.testclient import TestClient

from app.main import create_app

BROWSER_ORIGIN = "http://localhost:5183"


def test_cors_origin_configured_with_trailing_slash_allows_the_browser_origin(monkeypatch):
    """A trailing-slash CORS_ORIGINS entry still matches the browser's slashless Origin."""
    monkeypatch.setenv("CORS_ORIGINS", f"{BROWSER_ORIGIN}/")
    client = TestClient(create_app())

    response = client.get("/api/version", headers={"Origin": BROWSER_ORIGIN})

    assert response.headers.get("access-control-allow-origin") == BROWSER_ORIGIN
