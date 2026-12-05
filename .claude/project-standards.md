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
- backend/app/: FastAPI app, split into core/ (config, db), models/, schemas/, routers/, services/, repositories/; main.py registers routers
- backend/tests/: pytest, unit/ and integration/ with a shared conftest.py
- frontend/src/: React + TypeScript (Vite); components/ for UI, api/ for backend clients, tests beside the file they cover
- e2e/: Playwright specs in tests/, UAT Gherkin in uat/scenarios/ and manual scripts in uat/scripts/

## Naming
- Module: backend/app/services/note_service.py (snake_case, `{entity}_{layer}.py`)
- Class: NoteRepositoryProtocol (PascalCase)
- Function: create_note (snake_case); React component AppFooter (PascalCase file and function)
- Test file: backend/tests/unit/test_note_service_unit.py, frontend/src/components/AppFooter.test.tsx, e2e/tests/TEST-01_static_landing_page.spec.ts

## Canonical modules
- Router: backend/app/routers/notes.py
- Service: backend/app/services/note_service.py
- Repository: backend/app/repositories/note_repository.py
- Component: frontend/src/components/NoteForm.tsx
- Test: backend/tests/integration/test_notes_integration.py

## Documentation convention
- Python: a module docstring naming the work item, and a one-line docstring on every function and Protocol method
- TypeScript: no JSDoc; comments only where the reason is not obvious
