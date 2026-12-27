"""Shared fixtures. pytest finds this file by its name and gives its fixtures to every test."""

from pathlib import Path

import pytest
from helpers import MakeCtx, ctx_factory


@pytest.fixture
def make_ctx(tmp_path: Path) -> MakeCtx:
    """`t = await make_ctx()`: a scaffolded temp vault, a fixed clock and an FX stub (see helpers.py)."""
    return ctx_factory(tmp_path)
