"""Response schema for the version endpoint (TEST-05).

TEST-09 adds the `commit` field carrying the build commit.
"""

from pydantic import BaseModel


class VersionResponse(BaseModel):
    """Response body for GET /api/version."""

    version: str
    # Sourced from the BUILD_COMMIT environment variable (TEST-09).
    commit: str
