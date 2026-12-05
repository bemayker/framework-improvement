"""Router for GET /api/time (FEAT-1, recreated by BUG-01).

BUG-01: every response carries `Cache-Control: no-store`, so the CDN in front
of the deployed API never stores it and each request reaches the origin for a
fresh `now`. The header is set on this route only, not as app-wide middleware.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.time_service import get_current_time

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked as not storable by caches."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_current_time().isoformat(), timezone="UTC")
