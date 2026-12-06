"""Unit tests for the version response schema (backend/app/schemas/version.py), TEST-09."""

import pytest
from pydantic import ValidationError

from app.schemas.version import VersionResponse


def test_version_response_requires_version_and_commit():
    """Both fields are required strings; a missing or non-string field is rejected."""
    response = VersionResponse(version="0.1.0", commit="abc")
    assert response.version == "0.1.0"
    assert response.commit == "abc"

    with pytest.raises(ValidationError):
        VersionResponse(commit="abc")
    with pytest.raises(ValidationError):
        VersionResponse(version="0.1.0")
    with pytest.raises(ValidationError):
        VersionResponse(version=1, commit="abc")
    with pytest.raises(ValidationError):
        VersionResponse(version="0.1.0", commit=None)
