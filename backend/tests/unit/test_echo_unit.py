"""Unit tests for the echo schemas (TEST-06)."""

import pytest
from pydantic import ValidationError

from app.schemas.echo import ECHO_MSG_MAX_LENGTH, EchoQuery, EchoResponse


def test_echo_query_accepts_msg_at_max_length():
    """Boundary: exactly 200 characters is valid."""
    query = EchoQuery(msg="a" * ECHO_MSG_MAX_LENGTH)

    assert len(query.msg) == 200


def test_echo_query_rejects_msg_longer_than_max_length():
    """Error case: 201 characters is rejected by the schema itself."""
    with pytest.raises(ValidationError) as excinfo:
        EchoQuery(msg="a" * (ECHO_MSG_MAX_LENGTH + 1))

    assert excinfo.value.errors()[0]["type"] == "string_too_long"


def test_echo_query_requires_msg():
    """Error case: msg is required."""
    with pytest.raises(ValidationError) as excinfo:
        EchoQuery()

    assert excinfo.value.errors()[0]["type"] == "missing"


def test_echo_response_serializes_to_echo_field():
    """Happy path: the response body is {"echo": ...}."""
    assert EchoResponse(echo="hello").model_dump() == {"echo": "hello"}
