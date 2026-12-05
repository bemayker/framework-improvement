"""Router for GET /api/time (FEAT-1, restored and fixed by BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.time_service import get_server_time

# The CDN in front of the deployed API caches any response without a cache
# directive, which served a stale `now` (BUG-01).
NO_STORE = "no-store"

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked as not cacheable."""
    response.headers["Cache-Control"] = NO_STORE
    return ServerTimeResponse(now=get_server_time(), timezone="UTC")
