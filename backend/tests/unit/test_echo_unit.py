"""Unit tests for the echo schemas (TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoQuery, EchoResponse


def test_echo_msg_max_length_is_200():
    """The declared bound is 200 characters."""
    assert ECHO_MSG_MAX_LENGTH == 200


def test_echo_query_accepts_msg_at_max_length():
    """Edge case: a msg of exactly the bound validates."""
    msg = "a" * ECHO_MSG_MAX_LENGTH

    assert EchoQuery(msg=msg).msg == msg


def test_echo_query_rejects_msg_over_max_length():
    """Error case: a msg one character over the bound is rejected."""
    with pytest.raises(ValidationError):
        EchoQuery(msg="a" * (ECHO_MSG_MAX_LENGTH + 1))


def test_echo_query_without_msg_raises_validation_error():
    """Error case: msg is required."""
    with pytest.raises(ValidationError):
        EchoQuery()


def test_echo_response_serializes_to_echo_key():
    """Happy path: the response body dumps to a single echo key."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}
