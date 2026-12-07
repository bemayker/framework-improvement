"""Router for GET /api/time (BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import SERVER_TIMEZONE, get_server_now

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the current server time, marked uncacheable for every intermediary.

    The deployed CDN caches any response without a cache directive, which made
    two requests a second apart return the same `now`.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_server_now().isoformat(), timezone=SERVER_TIMEZONE)
