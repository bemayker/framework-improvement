"""Unit tests for the echo schemas (TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoQuery, EchoResponse


def test_echo_query_accepts_msg_at_max_length():
    """Edge case: exactly 200 characters is accepted."""
    query = EchoQuery(msg="a" * ECHO_MSG_MAX_LENGTH)

    assert len(query.msg) == 200


def test_echo_query_rejects_msg_over_max_length():
    """Error case: 201 characters fails with string_too_long."""
    with pytest.raises(ValidationError) as excinfo:
        EchoQuery(msg="a" * (ECHO_MSG_MAX_LENGTH + 1))

    assert excinfo.value.errors()[0]["type"] == "string_too_long"


def test_echo_query_without_msg_raises_validation_error():
    """Error case: msg is required."""
    with pytest.raises(ValidationError) as excinfo:
        EchoQuery()

    assert excinfo.value.errors()[0]["type"] == "missing"


def test_echo_query_declares_max_length_200():
    """The bound is declared in the schema's JSON schema."""
    schema = EchoQuery.model_json_schema()

    assert schema["properties"]["msg"]["maxLength"] == 200


def test_echo_response_serializes_echo_field():
    """Happy path: the response serialises to {"echo": ...}."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}
