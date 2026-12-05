"""Router for GET /api/time (FEAT-1).

There is deliberately no service layer: reading the clock is neither business
logic nor a transactional boundary, so a service would wrap one stdlib call.
"""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


def utc_now() -> datetime:
    """Read the clock as an aware UTC datetime (a module attribute so tests can replace it)."""
    return datetime.now(UTC)


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time() -> ServerTimeResponse:
    """Return the server's current UTC time, read on every request."""
    return ServerTimeResponse(now=utc_now())
