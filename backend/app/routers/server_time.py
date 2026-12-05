"""Router for GET /api/time (BUG-01, recreating the FEAT-1 slice)."""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked uncacheable.

    `Cache-Control: no-store` stops an edge cache in front of the API from
    serving one stale `now` to every client (BUG-01). It is set on this route
    only: the defect names one route, and a global directive would change the
    caching of every other endpoint.
    """
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(
        now=server_time_service.get_current_server_time(), timezone="UTC"
    )
