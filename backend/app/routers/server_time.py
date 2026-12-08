"""Router for GET /api/time (BUG-01).

The response carries `Cache-Control: no-store` because the CDN in front of the
deployed API otherwise caches it (no cache directive) and serves one stale
`now` to every caller.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["server-time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable by any edge cache."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(
        now=server_time_service.get_server_time().isoformat(), timezone="UTC"
    )
