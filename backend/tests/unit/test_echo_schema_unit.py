"""Unit tests for the echo schemas (TEST-06), isolated from HTTP."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoQuery, EchoResponse


def test_echo_query_accepts_200_char_msg():
    """Boundary: exactly the maximum length is accepted."""
    msg = "a" * ECHO_MSG_MAX_LENGTH

    assert EchoQuery(msg=msg).msg == msg


def test_echo_query_rejects_201_char_msg():
    """Boundary: one character over the maximum is rejected by the schema."""
    with pytest.raises(ValidationError) as error:
        EchoQuery(msg="a" * (ECHO_MSG_MAX_LENGTH + 1))

    assert error.value.errors()[0]["type"] == "string_too_long"


def test_echo_query_rejects_missing_msg():
    """Error case: msg is required and has no default."""
    with pytest.raises(ValidationError) as error:
        EchoQuery()

    assert error.value.errors()[0]["type"] == "missing"
    assert error.value.errors()[0]["loc"] == ("msg",)


def test_echo_response_serializes_echo_field():
    """Happy path: the response model dumps to the contract's body."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}
