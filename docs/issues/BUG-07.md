---
id: BUG-07
type: bug
title: Health endpoint names the service
status: in_progress
branch: feature/BUG-07-health-service-field
depends_on: []
scaffold: false
pr: https://github.com/bemayker/framework-improvement/pull/1105
---

## Description / expected behaviour

VERIFY MDF-552: GET /api/health should include a `service` field with the value `framework-improvement` in its JSON answer (backend only).

## Acceptance criteria

- [ ] `GET /api/health` returns a JSON body with a `service` field whose value is `framework-improvement`.
- [ ] Backend only: no frontend change.
