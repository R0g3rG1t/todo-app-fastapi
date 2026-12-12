"""Esquemas Pydantic de la API."""
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class Status(str, Enum):
    pending = "pending"
    done = "done"


def _clean_title(value: Optional[str]) -> Optional[str]:
    if value is None:
        return value
    value = value.strip()
    if not value:
        raise ValueError("El título no puede estar vacío")
    return value


class TodoCreate(BaseModel):
    title: str = Field(..., max_length=200)
    description: Optional[str] = Field(None, max_length=2000)

    _validate_title = field_validator("title")(_clean_title)


class TodoUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[Status] = None

    _validate_title = field_validator("title")(_clean_title)


class Todo(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: Status
    created_at: str
