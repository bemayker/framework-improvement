"""Unit tests for the version response schema (TEST-09)."""

import pytest
from pydantic import ValidationError

from app.schemas.version import VersionResponse


def test_version_response_declares_version_and_commit_as_required_strings():
    """Criterion 3: both fields are declared, typed str and required."""
    fields = VersionResponse.model_fields

    assert set(fields) == {"version", "commit"}
    for name in ("version", "commit"):
        assert fields[name].annotation is str
        assert fields[name].is_required()


def test_version_response_rejects_a_missing_commit():
    """Error case: omitting commit fails validation."""
    with pytest.raises(ValidationError):
        VersionResponse(version="0.1.0")
