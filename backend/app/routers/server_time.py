"""Router for GET /api/time (FEAT-1, BUG-01).

BUG-01: the CDN in front of the deployed API cached this response because it
carried no cache directive, so two requests a second apart returned the same
`now`. The header is set on this route only, not app-wide, because no other
route is in scope of the defect.
"""

from fastapi import APIRouter, Response

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_server_time

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_time(response: Response) -> ServerTimeResponse:
    """Return the server's current UTC time, marked uncacheable."""
    response.headers["Cache-Control"] = "no-store"
    return ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")
