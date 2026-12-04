DIAGNOSE BUG-02: does a CORS_ORIGINS entry with a trailing slash fail to match the browser's Origin, blocking the frontend?
Verdict: confirmed
Cause: backend/app/core/config.py:21-22 strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:52 passes it to CORSMiddleware, which compares exact strings against `Origin: http://localhost:5183`, so no allow-origin header is sent.
Fix direction: in `_read_cors_origins` (config.py:21) also `rstrip("/")` each entry before the empty check; blank/unset stays on DEFAULT_CORS_ORIGINS.
Fix direction: add a unit test in backend/tests/unit/test_config_unit.py (trailing-slash entry resolves to no-slash) and one asserting the allow-origin header via the app.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from fastapi.testclient import TestClient; from app.main import create_app; r=TestClient(create_app()).get('/api/health',headers={'Origin':'http://localhost:5183'}); print(r.headers.get('access-control-allow-origin'))"` (no DB needed); ran: printed `None` (expected `http://localhost:5183`)

## Evidence

```python
# backend/app/core/config.py:19-22
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
# backend/app/main.py:50-52
app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins), ...)
```
