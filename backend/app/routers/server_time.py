"""Router for GET /api/time (FEAT-1).

No service module: reading the clock touches no persistence and no
transaction, so the single line of logic lives here as `utc_now`, which also
gives tests one seam to replace the clock (planned deviation, see the plan).
"""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


def utc_now() -> datetime:
    """Return the current time as an aware UTC datetime."""
    return datetime.now(UTC)


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time() -> ServerTimeResponse:
    """Return the server's current UTC time, read on every request."""
    return ServerTimeResponse(now=utc_now())
