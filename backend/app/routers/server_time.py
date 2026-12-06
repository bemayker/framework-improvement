"""Router for GET /api/time (FEAT-1, restored by BUG-01).

BUG-01: the CDN in front of the API cached this response because it carried
no cache directive, so two requests a second apart returned the same `now`.
`Cache-Control: no-store` tells every cache not to keep it.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_current_server_time

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, uncacheable."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_current_server_time())
