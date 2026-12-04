"""Unit tests for the version response schema (backend/app/schemas/version.py)."""

import pytest
from pydantic import ValidationError

from app.schemas.version import VersionResponse


def test_version_response_requires_version_and_commit_strings():
    """Both fields are required strings: omitting either is rejected."""
    body = VersionResponse(version="0.1.0", commit="abc1234")
    assert body.model_dump() == {"version": "0.1.0", "commit": "abc1234"}

    with pytest.raises(ValidationError):
        VersionResponse(version="0.1.0")
    with pytest.raises(ValidationError):
        VersionResponse(commit="abc1234")
