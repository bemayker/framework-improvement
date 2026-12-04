"""Router for GET /api/time (FEAT-1, BUG-01).

Design intent: the route itself sets `Cache-Control: no-store`, so a CDN in
front of the API never stores a response; other routes' caching is untouched.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_server_time

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable by any edge."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")
