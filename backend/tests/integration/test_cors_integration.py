"""Integration tests for CORS wiring (BUG-02).

An origin configured with a trailing slash must match the browser's origin,
which never carries one. Observed at the HTTP layer: the real app, a real
request with an Origin header, the real CORSMiddleware response.
"""

from fastapi.testclient import TestClient

from app.main import create_app

BROWSER_ORIGIN = "http://localhost:5183"


def _allow_origin_header(origin: str) -> str | None:
    """Return the Access-Control-Allow-Origin the app answers `origin` with."""
    client = TestClient(create_app())
    response = client.get("/api/version", headers={"Origin": origin})
    return response.headers.get("access-control-allow-origin")


def test_cors_origin_configured_with_trailing_slash_matches_browser_origin(monkeypatch):
    """The reported defect: `http://localhost:5183/` must allow `http://localhost:5183`."""
    monkeypatch.setenv("CORS_ORIGINS", BROWSER_ORIGIN + "/")

    assert _allow_origin_header(BROWSER_ORIGIN) == BROWSER_ORIGIN


def test_cors_origin_with_trailing_slash_among_several_entries_still_matches(monkeypatch):
    """Edge case: only the slashed entry is normalised; its neighbour is untouched."""
    monkeypatch.setenv("CORS_ORIGINS", "https://other.example," + BROWSER_ORIGIN + "/")

    assert _allow_origin_header(BROWSER_ORIGIN) == BROWSER_ORIGIN
    assert _allow_origin_header("https://other.example") == "https://other.example"
