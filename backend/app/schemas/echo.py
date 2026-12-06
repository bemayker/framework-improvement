"""Response schema and input bound for the echo endpoint (TEST-06)."""

from pydantic import BaseModel

# The single statement of the bound: the router imports it, so the OpenAPI
# schema and the 422 validation both derive from this one value.
ECHO_MSG_MAX_LENGTH = 200


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
