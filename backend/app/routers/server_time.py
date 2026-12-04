"""Router for GET /api/time (FEAT-1, recreated by BUG-01).

BUG-01: on the deployed environment a CDN cached this response because it
carried no cache directive, so two requests a second apart returned the same
`now`. `Cache-Control: no-store` forbids any shared cache from storing it.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable by any edge cache."""
    response.headers["Cache-Control"] = "no-store"
    current = server_time_service.current_utc_time()
    return ServerTimeResponse(now=current.isoformat(), timezone="UTC")
