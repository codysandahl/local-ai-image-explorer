from datetime import datetime, timezone
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field

CreativityLevel = Literal["mild", "normal", "wild"]


class GenerateRequest(BaseModel):
    base_prompt: str
    remix_phrases: list[str] = Field(default_factory=list)
    text_model: str
    image_model: str
    width: int = 512
    height: int = 512
    seed: int | None = None
    creativity_level: CreativityLevel = "normal"


class GeneratedImage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    image_base64: str
    mime_type: str = "image/png"
    prompt: str
    model: str
    text_model: str
    width: int
    height: int
    seed: int
    creativity_level: CreativityLevel
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ModelsResponse(BaseModel):
    models: list[str]
    suggested_text_model_ids: list[str]
    suggested_image_model_ids: list[str]


class ErrorResponse(BaseModel):
    code: str
    stage: str | None = None
    message: str
