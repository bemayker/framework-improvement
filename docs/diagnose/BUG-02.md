DIAGNOSE BUG-02: Why does a CORS_ORIGINS entry with a trailing slash block the browser's origin?
Verdict: confirmed
Cause: backend/app/core/config.py:19-22 `_read_cors_origins` strips whitespace only, so `http://localhost:5183/` is kept verbatim.
Cause: backend/app/main.py:52 passes it unchanged to CORSMiddleware `allow_origins`, which compares exact strings against the slashless browser `Origin`, so no ACAO header is sent.
Fix direction: in `_read_cors_origins`, also `rstrip("/")` each entry (before the empty-entry filter), so unset and blank still fall back to DEFAULT_CORS_ORIGINS.
Fix direction: add a unit test in backend/tests/unit/test_config_unit.py (trailing-slash entry resolves to the slashless origin); it fails before the change and passes after.
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md
Reproduction: `bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c "from app.core.config import get_settings; print(get_settings().cors_origins)"`; ran: printed `('http://localhost:5183/',)`, the slash survives into the allow list (the curl against a running server was not run)

## Evidence

```python
def _read_cors_origins() -> tuple[str, ...]:
    entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
    return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```

`backend/app/main.py:52`: `allow_origins=list(settings.cors_origins)`.
