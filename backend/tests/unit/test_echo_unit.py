"""Unit tests for the echo schema (backend/app/schemas/echo.py, TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoResponse


def test_echo_response_serialises_echo_field():
    """Happy path: the model serialises to {"echo": ...}."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}


def test_echo_response_keeps_empty_string():
    """Edge case: an empty string is a valid echo."""
    assert EchoResponse(echo="").model_dump() == {"echo": ""}


def test_echo_response_rejects_missing_echo_field():
    """Error case: the echo field is required."""
    with pytest.raises(ValidationError):
        EchoResponse()


def test_echo_msg_max_length_is_200():
    """The declared bound is 200 characters."""
    assert ECHO_MSG_MAX_LENGTH == 200
