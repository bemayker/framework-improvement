"""Unit tests for the echo response schema (TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoResponse


def test_echo_response_serializes_to_echo_key():
    """Happy path: the model dumps to exactly one `echo` key."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}


def test_echo_response_keeps_empty_string():
    """Edge case: an empty string is a valid echo, not coerced or dropped."""
    assert EchoResponse(echo="").model_dump() == {"echo": ""}


def test_echo_response_rejects_non_string_echo():
    """Error case: a non-string value fails validation."""
    with pytest.raises(ValidationError):
        EchoResponse(echo=123)


def test_echo_msg_max_length_is_200():
    """The bound the router declares is the 200 the acceptance criteria state."""
    assert ECHO_MSG_MAX_LENGTH == 200
