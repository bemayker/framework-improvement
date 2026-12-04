"""Unit tests for the echo schema and handler (TEST-06), no HTTP client."""

from app.routers.echo import get_echo
from app.schemas.echo import EchoResponse


def test_echo_response_serializes_to_echo_field():
    """Criterion 4: the schema serializes to exactly one `echo` field."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}


def test_get_echo_returns_echo_response_instance():
    """Criterion 4: the handler returns the schema, not a bare dict."""
    result = get_echo(msg="hello")

    assert isinstance(result, EchoResponse)
    assert result.echo == "hello"
