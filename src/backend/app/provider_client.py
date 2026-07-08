import base64
import io
import time

from openai import APITimeoutError, AsyncOpenAI, OpenAIError
from PIL import Image

from .config import Settings
from .creativity_levels import instruction_for
from .errors import ProviderRequestError, ProviderTimeoutError


class ProviderClient:
    def __init__(self, settings: Settings):
        self._settings = settings
        self._client = AsyncOpenAI(
            base_url=settings.provider_base_url,
            api_key=settings.provider_api_key or "not-set",
        )
        self._models_cache: list[str] | None = None
        self._models_cache_at: float = 0.0

    async def list_models(self) -> list[str]:
        now = time.monotonic()
        if self._models_cache is not None and (now - self._models_cache_at) < self._settings.models_cache_ttl_s:
            return self._models_cache

        try:
            response = await self._client.models.list()
        except APITimeoutError as exc:
            raise ProviderTimeoutError(str(exc), stage="models") from exc
        except OpenAIError as exc:
            raise ProviderRequestError(str(exc), stage="models") from exc

        models = sorted({item.id for item in response.data})
        self._models_cache = models
        self._models_cache_at = now
        return models

    async def expand_prompt(
        self, text_model: str, base_prompt: str, remix_subset: list[str], creativity_level: str
    ) -> str:
        directions = ", ".join(remix_subset) if remix_subset else "(none — vary the base scene creatively on your own)"
        try:
            response = await self._client.chat.completions.create(
                model=text_model,
                messages=[
                    {
                        "role": "system",
                        "content": instruction_for(creativity_level),
                    },
                    {
                        "role": "user",
                        "content": f"Base scene: {base_prompt}\nCreative directions to weave in: {directions}",
                    },
                ],
                temperature=0.95,
                max_tokens=4096,
                timeout=self._settings.text_gen_timeout_s,
            )
        except APITimeoutError as exc:
            raise ProviderTimeoutError(str(exc), stage="text") from exc
        except OpenAIError as exc:
            raise ProviderRequestError(str(exc), stage="text") from exc

        content = (response.choices[0].message.content or "").strip()
        #print(f"Expanded prompt: {content}")
        return content or base_prompt

    async def generate_image(
        self, image_model: str, prompt: str, width: int, height: int, seed: int
    ) -> tuple[str, str, int, int]:
        try:
            response = await self._client.images.generate(
                model=image_model,
                prompt=prompt,
                size=f"{width}x{height}",
                response_format="b64_json",
                timeout=self._settings.image_gen_timeout_s,
                extra_body={"seed": seed},
            )
        except APITimeoutError as exc:
            raise ProviderTimeoutError(str(exc), stage="image") from exc
        except OpenAIError as exc:
            raise ProviderRequestError(str(exc), stage="image") from exc

        image_base64 = response.data[0].b64_json
        if image_base64 is None:
            raise ProviderRequestError("Provider did not return base64 image data", stage="image")

        raw = base64.b64decode(image_base64, validate=True)
        try:
            actual_width, actual_height = Image.open(io.BytesIO(raw)).size
        except Exception as exc:
            raise ProviderRequestError(f"Provider returned undecodable image data: {exc}", stage="image") from exc

        return image_base64, "image/png", actual_width, actual_height
