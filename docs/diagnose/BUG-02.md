DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash block the frontend?
Verdict: confirmed
Cause: backend/app/core/config.py:19-22 `_read_cors_origins` strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:52 passes it to CORSMiddleware `allow_origins`, which compares exact strings with the browser's slashless Origin, so no ACAO header is sent.
Fix direction: in `_read_cors_origins`, also strip trailing `/` from each entry (`entry.strip().rstrip("/")`), before the empty-entry filter.
Fix direction: add a unit test in backend/tests/unit/test_config_unit.py (fails before, passes after); blank/unset default path untouched.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md — arm=PUBLISH_ARM
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from app.core.config import get_settings; from fastapi.testclient import TestClient; from app.main import app; print(get_settings().cors_origins); r=TestClient(app).get('/api/health', headers={'Origin':'http://localhost:5183'}); print(r.status_code, r.headers.get('access-control-allow-origin'))"` from the repo root (uv, no DB needed); ran: cors_origins=('http://localhost:5183/',), status 503 (health degraded, no DATABASE_URL), access-control-allow-origin None

## Evidence

```python
# backend/app/core/config.py:19-22
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

Observed with `CORS_ORIGINS=http://localhost:5183/` and `Origin: http://localhost:5183`: settings hold `('http://localhost:5183/',)` and the response has no `access-control-allow-origin` header.
