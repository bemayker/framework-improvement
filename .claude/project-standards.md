# Project standards

Derived by `/sync-project` from this repository's own configuration (`hooks/lib/project-standards.sh`); a re-run re-derives every section. The one hand setting is the docstring switch below. Every builder dispatch reads this file in its handover.

## Gate

Run on every commit by `hooks/standards-gate.sh`, on the changed files each row covers, from the row's folder. A failing row refuses the commit: fix what the tool names and commit again. These are this repository's tools; the framework adds none.

| Check | Folder | Files | Command |
|---|---|---|---|
| lint | backend | *.py | `uv run ruff check` |
| docstrings | backend | *.py | `uv run ruff check --select D101,D102,D103` |

## Docstrings

- Docstring rule: on
- Public functions, methods and classes carry a docstring (JSDoc in JavaScript and TypeScript), checked by the `docstrings` rows above. Set the rule to `off` here to stop them for this project.

## Test runner

- Test gate command (from `CLAUDE.md`): uv run --directory backend pytest -q && npm --prefix frontend test. The test gate runs it before every push; this file adds nothing to it.

## Layout
- backend/app: FastAPI app, layered into routers/, services/, repositories/, schemas/, models/ and core/ (config.py, db.py), wired in main.py
- backend/tests: unit/ and integration/ pytest suites with shared fixtures in conftest.py
- frontend/src: React + TypeScript (Vite), components in components/ with a colocated *.test.tsx per component
- e2e/tests: Playwright specs named {feature_id}_{slug}.spec.ts
- docs/issues: local work items; docs/runs: run records

## Naming
- Module: backend/app/services/note_service.py; class: NoteRepository; function: get_note_repository
- Backend test file: test_note_service_unit.py, test_notes_integration.py
- Frontend component: NoteForm.tsx with NoteForm.test.tsx; e2e spec: TEST-03_simple_note_form.spec.ts

## Canonical modules
- router: backend/app/routers/notes.py
- service: backend/app/services/note_service.py
- repository: backend/app/repositories/note_repository.py
- schema: backend/app/schemas/note.py
- component: frontend/src/components/NoteForm.tsx
- unit test: backend/tests/unit/test_note_service_unit.py
- integration test: backend/tests/integration/test_notes_integration.py

## Documentation convention
- Python modules open with a one-line docstring naming the work item (e.g. """Router for the notes endpoints (TEST-03): ..."""); functions carry short docstrings
