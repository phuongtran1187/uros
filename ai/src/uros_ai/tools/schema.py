"""Shared pieces for tool definitions: annotations and model fields as tool parameters."""

from pydantic import BaseModel
from pydantic.fields import FieldInfo

READ_ONLY = {"readOnlyHint": True}
DESTRUCTIVE = {"destructiveHint": True}


def arg(model: type[BaseModel], name: str) -> FieldInfo:
    """The model's field as a tool parameter: its description, limits, alias and default go into the schema.

    Use it as `name: Annotated[str, arg(Model, "name")]`, so each field is described once, in uros_ai.backend.
    """
    return model.model_fields[name]
