DIAGNOSE BUG-02: Does a CORS_ORIGINS entry with a trailing slash fail to match the browser's origin, so the frontend is silently blocked?
Verdict: confirmed
Cause: backend/app/core/config.py:21-22 `_read_cors_origins` strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:52 passes it to CORSMiddleware `allow_origins`, which compares by exact string to the slash-less `Origin` header, so no ACAO header is sent and nothing logs.
Fix direction: Strip trailing slashes from each entry in `_read_cors_origins` (`entry.strip().rstrip("/")`); the unset and blank fallback to DEFAULT_CORS_ORIGINS stays as is.
Fix direction: Add a unit test in backend/tests/unit/test_config_unit.py that sets a trailing-slash value and asserts the normalised origin; it fails before the fix.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from fastapi.testclient import TestClient; from app.main import app; r=TestClient(app).get('/api/health',headers={'Origin':'http://localhost:5183'}); print(r.headers.get('access-control-allow-origin'))"` (no database needed); ran: prints `None`, no ACAO header (expected `http://localhost:5183`).

## Evidence

```python
# backend/app/core/config.py
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

```python
# backend/app/main.py
app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins), ...)
```

Run with `CORS_ORIGINS=http://localhost:5183/` and `Origin: http://localhost:5183`: response 503 (no database in this environment), `access-control-allow-origin` absent.
