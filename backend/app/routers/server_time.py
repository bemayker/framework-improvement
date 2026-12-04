"""Router for GET /api/time (BUG-01, recreating FEAT-1).

The response carries `Cache-Control: no-store` so a CDN in front of the API
never serves a stale `now`. The header is set on this route only: the defect
names this one endpoint, and an app-wide directive would change caching of
the other routes.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_current_utc_time

router = APIRouter(prefix="/api", tags=["server-time"])

CACHE_CONTROL_NO_STORE = "no-store"


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked as uncacheable."""
    response.headers["Cache-Control"] = CACHE_CONTROL_NO_STORE
    return ServerTimeResponse(now=get_current_utc_time(), timezone="UTC")
