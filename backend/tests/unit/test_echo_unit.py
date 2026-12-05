"""Unit tests for the echo schemas (TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoQuery, EchoResponse


def test_echo_response_serializes_echo_field():
    """Happy path: the response model serializes to the echo body."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}


def test_echo_query_accepts_msg_of_200_characters():
    """Edge case: exactly 200 characters is accepted."""
    msg = "a" * ECHO_MSG_MAX_LENGTH

    assert EchoQuery(msg=msg).msg == msg


def test_echo_query_rejects_msg_longer_than_200_characters():
    """Error case: 201 characters raises a validation error."""
    with pytest.raises(ValidationError):
        EchoQuery(msg="a" * (ECHO_MSG_MAX_LENGTH + 1))


def test_echo_query_without_msg_raises_validation_error():
    """Error case: msg is required."""
    with pytest.raises(ValidationError):
        EchoQuery()


def test_echo_query_declares_max_length_200_in_schema():
    """The bound lives in the schema, not in a handler check."""
    schema = EchoQuery.model_json_schema()

    assert schema["properties"]["msg"]["maxLength"] == 200
