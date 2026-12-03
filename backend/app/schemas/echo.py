"""Schemas for the echo endpoint (TEST-06).

The 200-character bound lives here, on the query model, so FastAPI's request
validation answers the standard 422 and the handler holds no length check.
"""

from pydantic import BaseModel, Field

ECHO_MSG_MAX_LENGTH = 200


class EchoQuery(BaseModel):
    """Query parameters for GET /api/echo."""

    msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
