DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash block the browser's origin?
Verdict: confirmed
Cause: backend/app/core/config.py:19 `_read_cors_origins` strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:46 passes it to CORSMiddleware `allow_origins`, which compares exact strings against the slash-less browser Origin, so no ACAO header is sent.
Fix direction: in `_read_cors_origins`, also `rstrip("/")` each entry before the empty-entry filter (unset/blank still falls to the default).
Fix direction: add a unit test on `_read_cors_origins`/`get_settings` that fails before and passes after.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md — arm= (see publish line)
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from fastapi.testclient import TestClient; from app.main import app; r=TestClient(app).get('/api/health',headers={'Origin':'http://localhost:5183'}); print(r.status_code, r.headers.get('access-control-allow-origin'))"`; ran: printed `503 None` (503 is the DB-less health body; ACAO header absent, defect reproduced)

## Evidence

```python
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```
