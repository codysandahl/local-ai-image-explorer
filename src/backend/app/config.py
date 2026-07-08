from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../../.env", env_file_encoding="utf-8", extra="ignore")

    provider_base_url: str = "https://api.openai.com/v1"
    provider_api_key: str = ""

    text_gen_timeout_s: float = 8.0
    image_gen_timeout_s: float = 20.0

    image_model_name_hints: str = "dall-e,image,sdxl,stable-diffusion,flux,imagen,gpt-image"

    allowed_origins: str = "http://localhost:5173"

    models_cache_ttl_s: float = 60.0

    @property
    def image_model_hint_list(self) -> list[str]:
        return [h.strip().lower() for h in self.image_model_name_hints.split(",") if h.strip()]

    @property
    def allowed_origin_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
