"""Router for GET /api/time (BUG-01, recreating FEAT-1)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import SERVER_TIMEZONE, get_server_time

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current time, marked uncacheable.

    The header is set per route, not by middleware: the CDN served this
    endpoint stale, and other routes' caching is not part of that defect.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_server_time(), timezone=SERVER_TIMEZONE)
