"""Integration tests for the CORS wiring (settings through `create_app()` to the response).

BUG-02: a CORS_ORIGINS entry with a trailing slash never matched the browser's
`Origin` header, which has none, so no `Access-Control-Allow-Origin` came back.
These tests observe the response header itself. `/api/version` needs no
database, and the client is not entered as a context manager, so the startup
schema step does not run.
"""

from fastapi.testclient import TestClient

from app.main import create_app

ALLOW_ORIGIN_HEADER = "access-control-allow-origin"


def _get_version_headers_from(origin: str) -> dict[str, str]:
    """Return the response headers of GET /api/version sent with the given Origin."""
    response = TestClient(create_app()).get("/api/version", headers={"Origin": origin})
    return dict(response.headers)


def test_cors_origin_configured_with_trailing_slash_allows_the_browser_origin(monkeypatch):
    """Reproduction: `http://localhost:5183/` in the env must allow `http://localhost:5183`."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")

    headers = _get_version_headers_from("http://localhost:5183")

    assert headers.get(ALLOW_ORIGIN_HEADER) == "http://localhost:5183"


def test_cors_origins_all_with_trailing_slashes_each_allow_their_origin(monkeypatch):
    """Edge case: the second of two slash-terminated entries is allowed too."""
    monkeypatch.setenv("CORS_ORIGINS", "https://a.example/,https://b.example/")

    headers = _get_version_headers_from("https://b.example")

    assert headers.get(ALLOW_ORIGIN_HEADER) == "https://b.example"


def test_cors_origin_not_configured_is_not_allowed(monkeypatch):
    """Error case: an origin outside the configured list gets no allow header."""
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5183/")

    headers = _get_version_headers_from("https://evil.example")

    assert ALLOW_ORIGIN_HEADER not in headers
