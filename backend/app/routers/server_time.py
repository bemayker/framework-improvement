"""Router for GET /api/time (FEAT-1).

No service module: reading a clock is neither business logic nor a
transactional boundary, so the router reads it directly (planned deviation
recorded in the FEAT-1 plan).
"""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


def utc_now() -> datetime:
    """Read the clock as an aware UTC datetime (replaced in tests)."""
    return datetime.now(UTC)


@router.get("/time", response_model=ServerTimeResponse)
def get_time() -> ServerTimeResponse:
    """Return the server's current time, computed per request."""
    return ServerTimeResponse(now=utc_now())
