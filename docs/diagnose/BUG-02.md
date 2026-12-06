DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash block the frontend?
Verdict: confirmed
Cause: backend/app/core/config.py:21 `_read_cors_origins` strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:49 passes it to CORSMiddleware, which matches the browser's `Origin: http://localhost:5183` by exact string, so no ACAO header is sent.
Fix direction: in `_read_cors_origins`, `.rstrip("/")` each entry before the empty-entry filter (blank/unset default unchanged).
Fix direction: add a unit test in backend/tests/unit/test_config_unit.py that fails before and passes after.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md
Reproduction: CORS_ORIGINS=http://localhost:5183/ (via run-env.sh --set), uv run --directory backend python, TestClient GET /api/health with Origin: http://localhost:5183; ran: cors_origins=('http://localhost:5183/',), status 503 (no DATABASE_URL), access-control-allow-origin None

## Evidence

```python
# backend/app/core/config.py
entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

Observed settings with `CORS_ORIGINS=http://localhost:5183/`: `('http://localhost:5183/',)`. The response to `Origin: http://localhost:5183` carries no `access-control-allow-origin`.
