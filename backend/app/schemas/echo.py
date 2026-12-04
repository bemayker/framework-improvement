"""Schema and bound for the echo endpoint (TEST-06).

The length bound lives here, next to the response model, so the router can
declare it on the query parameter and FastAPI enforces it, rather than the
handler checking it by hand.
"""

from pydantic import BaseModel

ECHO_MSG_MAX_LENGTH = 200


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
