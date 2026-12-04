"""Business logic for resolving the running application's version (TEST-05).

The version is read from installed package metadata rather than hardcoded,
so it always reflects `[project].version` in backend/pyproject.toml without
any code change when that value is bumped.

TEST-09 adds the build commit: it comes from the BUILD_COMMIT setting and is
cut to 12 characters, because CI passes a full 40-character sha.
"""

import logging
from importlib.metadata import PackageNotFoundError, version

from app.core.config import get_settings

logger = logging.getLogger(__name__)

DISTRIBUTION_NAME = "task-notes-backend"
UNKNOWN_VERSION = "unknown"
UNKNOWN_COMMIT = "unknown"
BUILD_COMMIT_LENGTH = 12


def get_build_commit() -> str:
    """Return the build commit, at most BUILD_COMMIT_LENGTH characters long.

    A missing or blank BUILD_COMMIT means "unset" and yields UNKNOWN_COMMIT,
    so the default has this one source (Docker and compose pass an empty
    value through rather than repeating it).
    """
    value = (get_settings().build_commit or "").strip()
    if not value:
        return UNKNOWN_COMMIT
    return value[:BUILD_COMMIT_LENGTH]


def get_app_version() -> str:
    """Return the installed application's version.

    Falls back to a sentinel value when the distribution is not installed
    (e.g. pytest run without `uv run`, which still imports `app` via
    backend/tests/__init__.py's sys.path manipulation but does not register
    package metadata). The endpoint must always answer 200, never 500, so
    this failure mode is absorbed here rather than propagated.
    """
    try:
        return version(DISTRIBUTION_NAME)
    except PackageNotFoundError:
        logger.warning(
            "Distribution %r not installed; returning sentinel version %r. "
            "Run via `uv run` so the editable install registers metadata.",
            DISTRIBUTION_NAME,
            UNKNOWN_VERSION,
        )
        return UNKNOWN_VERSION
