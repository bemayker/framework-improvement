DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash block the frontend?
Verdict: confirmed
Cause: backend/app/core/config.py:21-22 splits and strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:52 passes it to CORSMiddleware, which matches the browser's slashless Origin exactly, so no allow-origin header is sent.
Fix direction: in `_read_cors_origins`, strip a trailing `/` from each entry (`entry.strip().rstrip("/")`) and drop entries left empty.
Fix direction: add a unit test on `get_settings()` with `CORS_ORIGINS=http://localhost:5183/`; unset and blank keep the default.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from fastapi.testclient import TestClient; from app.main import app; r=TestClient(app).get('/api/health',headers={'Origin':'http://localhost:5183'}); print(r.status_code, r.headers.get('access-control-allow-origin'))"`; ran: printed `503 None`, so no Access-Control-Allow-Origin header (503 is the unrelated no-database health state)

## Evidence

```python
# backend/app/core/config.py:19-22
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

```python
# backend/app/main.py:51-52
CORSMiddleware,
allow_origins=list(settings.cors_origins),
```
