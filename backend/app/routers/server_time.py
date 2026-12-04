"""Router for GET /api/time (FEAT-1).

No service module: reading a clock is neither business logic nor a
transactional boundary, so a service would be an abstraction with nothing
behind it (planned deviation from the Router -> Service -> Repository layering).
"""

from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.server_time import ServerTimeResponse

router = APIRouter(prefix="/api", tags=["time"])


@router.get("/time", response_model=ServerTimeResponse)
def get_server_time() -> ServerTimeResponse:
    """Return the server's current time, read fresh on every request."""
    return ServerTimeResponse(now=datetime.now(UTC))
