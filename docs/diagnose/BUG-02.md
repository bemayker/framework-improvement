DIAGNOSE BUG-02: Does a CORS_ORIGINS entry with a trailing slash fail to match the browser's Origin header?
Verdict: confirmed
Cause: backend/app/core/config.py:20 `_read_cors_origins` strips whitespace and drops empties but keeps the trailing "/".
Cause: backend/app/main.py:52 passes that entry verbatim to CORSMiddleware, which compares it exactly against the slash-less Origin, so no ACAO header is sent.
Fix direction: In `_read_cors_origins`, `rstrip("/")` each entry before the emptiness filter; unset and blank behaviour stays on the default.
Fix direction: Add a test that sets CORS_ORIGINS with a trailing slash and asserts the header (fails before, passes after).
Size: S — label mayker:ready-for-fix set
Questions: none
Noticed, not pursued: none
Written: docs/diagnose/BUG-02.md — arm=see publish line
Reproduction: CORS_ORIGINS=http://localhost:5183/ then GET /api/health with Origin http://localhost:5183 via TestClient (`bash ~/.mayker/mayker-dev/hooks/lib/run-env.sh --set CORS_ORIGINS=http://localhost:5183/ -- uv run --directory backend python -c ...`); ran: status 503 (DB unconfigured), access-control-allow-origin None

## Evidence

```python
# backend/app/core/config.py
entries = (entry.strip() for entry in (os.environ.get("CORS_ORIGINS") or "").split(","))
return tuple(entry for entry in entries if entry) or DEFAULT_CORS_ORIGINS
```
