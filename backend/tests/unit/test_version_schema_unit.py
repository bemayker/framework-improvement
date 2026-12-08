"""Unit tests for the version response schema (backend/app/schemas/version.py)."""

import pytest
from pydantic import ValidationError

from app.schemas.version import VersionResponse


def test_version_response_requires_version_and_commit_strings():
    """Both fields are required: omitting either is a validation error."""
    with pytest.raises(ValidationError):
        VersionResponse(version="1.0.0")
    with pytest.raises(ValidationError):
        VersionResponse(commit="abc1234")

    required = {name for name, f in VersionResponse.model_fields.items() if f.is_required()}
    assert required == {"version", "commit"}


def test_version_response_serializes_to_version_and_commit_only():
    """The body is exactly the two declared keys."""
    body = VersionResponse(version="1.0.0", commit="abc1234").model_dump()

    assert body == {"version": "1.0.0", "commit": "abc1234"}
