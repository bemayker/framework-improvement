"""Router for GET /api/time (BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked uncacheable.

    The CDN in front of the deployed API caches any response without a cache
    directive, which froze `now`; `no-store` is set on this route only.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=server_time_service.get_current_time())
