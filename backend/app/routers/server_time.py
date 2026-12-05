"""Router for GET /api/time (BUG-01, recreating FEAT-1's slice).

The response is marked `no-store` because the CDN in front of the deployed API
otherwise caches it and serves the same `now` to every caller.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import SERVER_TIMEZONE, get_server_time

NO_STORE = "no-store"

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable by any edge or browser cache."""
    response.headers["Cache-Control"] = NO_STORE
    return ServerTimeResponse(
        now=get_server_time().isoformat(), timezone=SERVER_TIMEZONE
    )
