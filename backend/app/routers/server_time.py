"""Router for GET /api/time (BUG-01, restoring FEAT-1's route)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_server_time as read_server_time

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time(response: Response) -> ServerTimeResponse:
    """Return the current server time in UTC, marked uncacheable.

    The no-store directive stops an edge cache (the CDN in front of the
    deployed API) from serving one stored `now` to every caller.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=read_server_time().isoformat(), timezone="UTC")
