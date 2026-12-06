"""Router for GET /api/time (FEAT-1, restored by BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_current_server_time

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked uncacheable.

    no-store stops the CDN in front of the API from serving a stale `now`.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_current_server_time())
