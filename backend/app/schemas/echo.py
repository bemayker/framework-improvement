"""Schemas for GET /api/echo (TEST-06)."""

from pydantic import BaseModel, Field

ECHO_MSG_MAX_LENGTH = 200


class EchoQuery(BaseModel):
    """Query string of GET /api/echo; the length bound is declared here."""

    msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)


class EchoResponse(BaseModel):
    """Body returned by GET /api/echo."""

    echo: str
