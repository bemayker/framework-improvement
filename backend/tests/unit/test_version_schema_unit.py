"""Unit test for the version response schema (TEST-09)."""

from app.schemas.version import VersionResponse


def test_version_response_declares_version_and_commit_string_fields():
    """Criterion 3: both fields are required strings in the Pydantic schema."""
    schema = VersionResponse.model_json_schema()

    assert set(schema["required"]) == {"version", "commit"}
    assert schema["properties"]["version"]["type"] == "string"
    assert schema["properties"]["commit"]["type"] == "string"
