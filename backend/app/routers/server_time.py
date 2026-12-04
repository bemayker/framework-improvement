"""Router for GET /api/time (FEAT-1).

Deliberately has no service layer: the endpoint reads the system clock and
wraps it in a schema, with no business logic, persistence or transaction.
`_utc_now` exists so tests can substitute the clock, not as a layer.
"""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


def _utc_now() -> datetime:
    """Return the current time as an aware UTC datetime."""
    return datetime.now(UTC)


@router.get("/time", response_model=ServerTimeResponse)
def get_time() -> ServerTimeResponse:
    """Return the server's current time, computed per request."""
    return ServerTimeResponse(now=_utc_now())
