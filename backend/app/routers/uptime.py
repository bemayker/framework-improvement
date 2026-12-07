"""Router for GET /api/uptime (TEST-07)."""

from fastapi import APIRouter, Request

from app.schemas.uptime import UptimeResponse
from app.services.uptime_service import ProcessStart, compute_uptime_seconds

router = APIRouter(prefix="/api", tags=["uptime"])


@router.get("/uptime", response_model=UptimeResponse)
def get_uptime(request: Request) -> UptimeResponse:
    """Return how long this app instance has been running."""
    process_start: ProcessStart = request.app.state.process_start
    return UptimeResponse(
        uptime_seconds=compute_uptime_seconds(process_start),
        started_at=process_start.started_at,
    )
