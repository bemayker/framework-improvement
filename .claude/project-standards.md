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
- backend/app/: FastAPI app, layered as routers/ (HTTP), services/ (logic), repositories/ (data access), schemas/ (Pydantic), models/, core/ (config, db)
- backend/tests/: pytest, split into unit/ and integration/, shared fixtures in conftest.py
- frontend/src/: React + Vite, components/ (UI, tests beside each component) and api/ (fetch clients)
- e2e/: Playwright specs in tests/, UAT Gherkin and manual scripts in uat/

## Naming
- Python module: backend/app/services/note_service.py (snake_case, layer suffix)
- Python function: create_note in note_service.py
- Python test file: backend/tests/unit/test_note_service_unit.py, backend/tests/integration/test_notes_integration.py
- React component: frontend/src/components/NoteForm.tsx (PascalCase), test NoteForm.test.tsx beside it
- E2E spec: e2e/tests/TEST-03_simple_note_form.spec.ts

## Canonical modules
- Router: backend/app/routers/notes.py
- Service: backend/app/services/note_service.py
- Repository: backend/app/repositories/note_repository.py
- Component: frontend/src/components/NoteForm.tsx
- API client: frontend/src/api/notes.ts
- Test: backend/tests/unit/test_note_service_unit.py

## Documentation convention
- Python: module docstring naming the work item, one-line function and class docstrings
- TypeScript: no JSDoc; short comments explain why, beside the code they justify
