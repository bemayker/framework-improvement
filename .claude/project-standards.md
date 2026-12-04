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
- backend/app/: FastAPI app; main.py wires routers; core/ (config, db), models/, schemas/, routers/, services/, repositories/
- backend/tests/: pytest; unit/ and integration/, shared fixtures in conftest.py
- frontend/src/: React + Vite; components/ (component plus co-located *.test.tsx), api/ (one client module per backend resource)
- e2e/: Playwright tests/, helpers/, and uat/ scenarios and scripts

## Naming
- Python module: backend/app/services/note_service.py (snake_case, layer suffix)
- Python class: NoteRepositoryProtocol (PascalCase)
- Python test file: backend/tests/unit/test_note_service_unit.py, backend/tests/integration/test_notes_integration.py
- React component: frontend/src/components/AppFooter.tsx with AppFooter.test.tsx beside it
- TS function: listNotes, createNote in frontend/src/api/notes.ts (camelCase)

## Canonical modules
- router: backend/app/routers/notes.py
- service: backend/app/services/note_service.py
- repository: backend/app/repositories/note_repository.py
- component: frontend/src/components/NoteForm.tsx
- API client: frontend/src/api/notes.ts
- test: backend/tests/unit/test_note_service_unit.py

## Documentation convention
- Python: module docstring naming the work item and the why; one-line class and function docstrings
- TypeScript: leading // comment block explaining why the module exists; no JSDoc
