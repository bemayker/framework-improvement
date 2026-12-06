DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash (http://localhost:5183/) send no Access-Control-Allow-Origin header for the browser's origin http://localhost:5183?
Verdict: confirmed
Cause: backend/app/core/config.py:20 `_read_cors_origins` only strips whitespace, so "http://localhost:5183/" is kept verbatim.
Cause: backend/app/main.py:52 hands it to CORSMiddleware `allow_origins`, which compares exact strings, so the slash-less browser Origin never matches.
Fix direction: In `_read_cors_origins`, also strip a trailing "/" from each entry (`entry.strip().rstrip("/")`), before the blank filter.
Fix direction: Add a unit test in backend/tests/unit/test_config_unit.py (fails before, passes after); unset and blank still return DEFAULT_CORS_ORIGINS.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md — PUBLISH_ARM
Reproduction: CORS_ORIGINS=http://localhost:5183/ then GET /api/health with `Origin: http://localhost:5183` via Starlette TestClient: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python <script>`, needs backend deps (uv), no DB; ran: access-control-allow-origin header absent (None; status 503 only because DATABASE_URL is unset, irrelevant to CORS)

## Evidence

`backend/app/core/config.py`:

```python
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

`backend/app/main.py`: `allow_origins=list(settings.cors_origins)`.

Observed run: `access-control-allow-origin` for `Origin: http://localhost:5183` with `CORS_ORIGINS=http://localhost:5183/` → `None`.
