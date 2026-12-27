"""Turn service results into JSON-ready values, the way the tools return them."""

import dataclasses

from uros_ai.vault_backend.lib.money import num


def to_json(value: object) -> object:
    """Dataclasses → dicts (fields that are None are left out), whole floats → ints.

    A None field means "not set", so its key is left out.
    A None inside a plain dict is kept and becomes JSON `null`.
    A field can set its JSON name: `from_: str = field(metadata={"json": "from"})`.
    """
    if dataclasses.is_dataclass(value) and not isinstance(value, type):
        return {
            f.metadata.get("json", f.name): to_json(v)
            for f in dataclasses.fields(value)
            if (v := getattr(value, f.name)) is not None
        }
    if isinstance(value, dict):
        return {str(k): to_json(v) for k, v in value.items()}
    if isinstance(value, list | tuple):
        return [to_json(v) for v in value]
    if isinstance(value, float):
        return num(value)
    return value
