"""Unit test for the version response schema (TEST-09)."""

from app.schemas.version import VersionResponse


def test_version_response_schema_declares_version_and_commit():
    """Criterion 3: the schema declares both fields as required strings."""
    fields = VersionResponse.model_fields

    assert set(fields) == {"version", "commit"}
    for name in ("version", "commit"):
        assert fields[name].annotation is str
        assert fields[name].is_required()
