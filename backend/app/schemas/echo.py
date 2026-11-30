"""Schemas for GET /api/echo (TEST-06)."""

from pydantic import BaseModel, Field

ECHO_MSG_MAX_LENGTH = 200


class EchoQuery(BaseModel):
    """Query parameters of GET /api/echo."""

    msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)


class EchoResponse(BaseModel):
    """Response body of GET /api/echo."""

    echo: str
