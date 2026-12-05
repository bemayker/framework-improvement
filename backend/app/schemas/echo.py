"""Schema and bound for the echo endpoint (TEST-06).

The length bound lives beside the response schema so the router declares it
on the query parameter and FastAPI publishes it in OpenAPI as `maxLength`.
"""

from pydantic import BaseModel

ECHO_MSG_MAX_LENGTH = 200


class EchoResponse(BaseModel):
    """Response body for GET /api/echo."""

    echo: str
