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
- backend/app/: FastAPI app, layered as routers/, services/, repositories/, schemas/, models/, core/ (config.py, db.py), wired in main.py
- backend/tests/: unit/ and integration/ pytest suites, shared fixtures in conftest.py
- frontend/src/: React + TypeScript (Vite); components/ (UI with a sibling .test.tsx), api/ (fetch client), App.tsx, main.tsx
- e2e/: tests/ (Playwright specs), uat/scenarios/ (.feature), uat/scripts/ (manual scripts), helpers/

## Naming
- Python module: backend/app/services/note_service.py; router: routers/notes.py; schema: schemas/note.py; repository: repositories/note_repository.py
- Backend tests: tests/unit/test_note_service_unit.py, tests/integration/test_notes_integration.py
- Frontend component: components/NoteForm.tsx with test components/NoteForm.test.tsx; API client api/notes.ts
- E2E spec: e2e/tests/TEST-03_simple_note_form.spec.ts; UAT: e2e/uat/scenarios/TEST-03_simple_note_form.feature

## Canonical modules
- router: backend/app/routers/notes.py
- service: backend/app/services/note_service.py
- repository: backend/app/repositories/note_repository.py
- schema: backend/app/schemas/note.py
- component: frontend/src/components/NoteForm.tsx
- API client: frontend/src/api/notes.ts
- backend unit test: backend/tests/unit/test_note_service_unit.py
- frontend test: frontend/src/components/NoteForm.test.tsx

## Documentation convention
- Python: a module docstring naming the work item and the layer's purpose (backend/app/services/note_service.py); `//` comments explain why in the frontend (frontend/src/components/NoteForm.tsx), no JSDoc seen there
