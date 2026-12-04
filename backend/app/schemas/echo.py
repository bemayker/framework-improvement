"""Schema and bound for the echo endpoint (TEST-06)."""

from pydantic import BaseModel

# The one definition of the longest accepted `msg`; the router declares it on
# the query parameter so FastAPI's validation (not a handler check) enforces it.
ECHO_MSG_MAX_LENGTH = 200


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
