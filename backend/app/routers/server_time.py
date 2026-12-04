"""Router for GET /api/time (FEAT-1).

No service module, a planned deviation: reading a clock is neither business
logic nor a transactional boundary. The clock read is a module-level function
so a test can replace it, and it is called inside the handler so every request
gets a fresh value.
"""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["server-time"])


def utc_now() -> datetime:
    """Return the current time as an aware UTC datetime."""
    return datetime.now(timezone.utc)


@router.get("/time", response_model=ServerTimeResponse)
def get_time() -> ServerTimeResponse:
    """Return the server's current UTC time."""
    return ServerTimeResponse(now=utc_now(), timezone="UTC")
