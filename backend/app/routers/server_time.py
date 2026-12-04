"""Router for GET /api/time (BUG-01, recreating FEAT-1's route).

The response carries `Cache-Control: no-store` because the CDN in front of the
deployed API otherwise caches it and serves a stale `now`. The header is set
on this route only: no other endpoint's caching is in scope.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked as not cacheable."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(
        now=server_time_service.get_server_time().isoformat(), timezone="UTC"
    )
