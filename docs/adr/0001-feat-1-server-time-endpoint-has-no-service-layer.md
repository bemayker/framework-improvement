# ADR 0001: FEAT-1 server time endpoint has no service layer

- Status: Accepted
- Date: 2026-12-04

## Context

FEAT-1 adds `GET /api/time`, which returns the server's current UTC time. `coding_standards.md` Section 2.2 places business logic in a Service layer behind the Router, with a Repository for data access. This endpoint has no business logic, no persistence and no transaction: it reads the system clock and wraps the value in the `ServerTimeResponse` schema. The item's tracker comment asked that no service module be added, following the decision taken on TEST-06.

## Decision

The clock read lives in the router module `backend/app/routers/server_time.py` as a module-level helper `_utc_now()`, with no Service or Repository behind the route. The helper exists for testability (the per-request freshness test patches it), not as a layer. Serialisation rules (`+00:00` offset, never naive) live in the Pydantic schema `backend/app/schemas/server_time.py`.

## Consequences

- One fewer module for a route that has nothing to delegate.
- A later change that gives this endpoint real logic (for example a configurable time zone or data access) introduces a service module at that point, per Section 2.2.
- Reviewers should not read the missing service layer on this router as a precedent for routes that do carry business logic.
