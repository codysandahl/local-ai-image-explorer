import json
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel

CONFIG_PATH = Path(__file__).resolve().parent / "creativity_levels.json"
REQUIRED_LEVEL_IDS = {"mild", "normal", "wild"}


class _LevelEntry(BaseModel):
    label: str
    instruction: str


class _CreativityLevelsFile(BaseModel):
    levels: dict[str, _LevelEntry]


@lru_cache
def load_levels() -> dict[str, str]:
    raw = CONFIG_PATH.read_text(encoding="utf-8")
    parsed = _CreativityLevelsFile.model_validate(json.loads(raw))

    missing = REQUIRED_LEVEL_IDS - parsed.levels.keys()
    if missing:
        raise ValueError(
            f"{CONFIG_PATH} is missing required creativity level(s): {sorted(missing)}"
        )

    return {level_id: entry.instruction for level_id, entry in parsed.levels.items()}


def instruction_for(level: str) -> str:
    return load_levels()[level]
