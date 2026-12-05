"""Request and response schemas for the echo endpoint (TEST-06)."""

from pydantic import BaseModel, Field

ECHO_MSG_MAX_LENGTH = 200


class EchoQuery(BaseModel):
    """Query parameters for GET /api/echo; `msg` is required and bounded."""

    msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
