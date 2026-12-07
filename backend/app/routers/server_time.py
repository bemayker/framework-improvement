"""Router for GET /api/time (BUG-01, FEAT-1).

BUG-01: the response carries `Cache-Control: no-store`, because a CDN in front
of the API otherwise caches it and serves one stale time to every caller.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_server_time

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable by any edge cache."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")
