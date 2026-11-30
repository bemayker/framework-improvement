"""Router for GET /api/time (FEAT-1)."""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


def utc_now() -> datetime:
    """Return the current time as an aware UTC datetime.

    Looked up by name at request time, so tests can substitute the clock.
    """
    return datetime.now(UTC)


@router.get("/time", response_model=ServerTimeResponse)
def get_time() -> ServerTimeResponse:
    """Return the server's current time, computed per request."""
    return ServerTimeResponse(now=utc_now())
