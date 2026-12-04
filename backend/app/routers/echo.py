"""Router for GET /api/echo (FEAT-1, tracker comment point 2).

No service module, a planned deviation: echoing a query parameter is not
business logic. `msg` is required and returned untrimmed, so a missing value
is FastAPI's own 422.
"""

from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.echo import EchoResponse

router = APIRouter(prefix="/api", tags=["echo"])


@router.get("/echo", response_model=EchoResponse)
def get_echo(msg: Annotated[str, Query()]) -> EchoResponse:
    """Return the `msg` query parameter verbatim."""
    return EchoResponse(echo=msg)
