"""Router for GET /api/time (FEAT-1, BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked uncacheable for the CDN."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(
        now=server_time_service.get_current_utc_time(), timezone="UTC"
    )
