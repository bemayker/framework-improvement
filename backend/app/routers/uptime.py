"""Router for GET /api/uptime (TEST-07)."""

from fastapi import APIRouter, Request

from app.schemas.uptime import UptimeResponse
from app.services.uptime_service import compute_uptime_seconds

router = APIRouter(prefix="/api", tags=["uptime"])


@router.get("/uptime", response_model=UptimeResponse)
def get_uptime(request: Request) -> UptimeResponse:
    """Return seconds since the app started and the fixed start instant."""
    mark = request.app.state.startup_mark
    return UptimeResponse(
        uptime_seconds=compute_uptime_seconds(mark),
        started_at=mark.started_at,
    )
