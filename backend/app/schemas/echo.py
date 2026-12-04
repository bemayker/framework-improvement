"""Response schema for GET /api/echo (FEAT-1, tracker comment point 2)."""

from pydantic import BaseModel


class EchoResponse(BaseModel):
    """The `msg` query parameter, returned verbatim."""

    echo: str
