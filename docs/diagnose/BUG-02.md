DIAGNOSE BUG-02: Does a CORS_ORIGINS entry with a trailing slash fail to match the browser's Origin header?
Verdict: confirmed
Cause: backend/app/core/config.py:21-22 splits and strips whitespace but keeps the trailing "/", so "http://localhost:5183/" is stored verbatim.
Cause: backend/app/main.py:52 hands that list to CORSMiddleware, which compares it exactly to the slash-less Origin, so no Access-Control-Allow-Origin is sent.
Fix direction: in `_read_cors_origins`, strip trailing "/" from each entry (`entry.strip().rstrip("/")`) before the empty-entry filter.
Fix direction: add a test with CORS_ORIGINS=http://localhost:5183/ that fails before the change; the unset/blank default path is untouched.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md — arm=PUBLISH_ARM
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from fastapi.testclient import TestClient; from app.main import create_app; r=TestClient(create_app()).get('/api/health',headers={'Origin':'http://localhost:5183'}); print(r.headers.get('access-control-allow-origin'))"` (needs uv and the backend venv; no database needed); ran: printed `None` (expected `http://localhost:5183`)

## Evidence

```python
# backend/app/core/config.py:19-22
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

```python
# backend/app/main.py:50-55
app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins), ...)
```
