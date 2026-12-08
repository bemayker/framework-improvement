"""Router for GET /api/time (BUG-01)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

# The edge cache in front of the deployed API stores any response that carries
# no directive, which served a stale `now`; no-store forbids that.
NO_STORE = "no-store"

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, never cacheable."""
    response.headers["Cache-Control"] = NO_STORE
    return ServerTimeResponse(
        now=server_time_service.get_server_time(), timezone="UTC"
    )
