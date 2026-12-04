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
- backend/app/: FastAPI app, layered as core (config, db), models, schemas, repositories, services, routers, with main.py wiring the app
- backend/tests/: unit/ and integration/ pytest suites plus conftest.py for shared fixtures
- frontend/src/: React and TypeScript, with components/ (each next to its .test.tsx), api/ (typed fetch clients) and App.tsx and main.tsx as entry points
- e2e/: Playwright specs in tests/, UAT Gherkin scenarios and manual scripts under uat/

## Naming
- Python module: note_service.py, note_repository.py, health.py (snake_case, one concern per file under its layer folder)
- Python function: create_note, list_notes (snake_case verbs)
- Python test file: test_note_service_unit.py, test_notes_integration.py (test_{module}_{tier}.py)
- React component: AppFooter.tsx exporting a default function AppFooter, with AppFooter.test.tsx beside it
- E2E spec: TEST-04_page_footer.spec.ts ({feature_id}_{slug}.spec.ts)

## Canonical modules
- router: backend/app/routers/notes.py
- service: backend/app/services/note_service.py
- repository: backend/app/repositories/note_repository.py
- schema: backend/app/schemas/note.py
- component: frontend/src/components/AppFooter.tsx
- api client: frontend/src/api/notes.ts
- unit test: backend/tests/unit/test_note_service_unit.py
- integration test: backend/tests/integration/test_notes_integration.py

## Documentation convention
- Python: a module docstring naming the feature and its design intent, and one-line docstrings on public functions and classes
- TypeScript: no JSDoc and no module headers; components are self-describing
