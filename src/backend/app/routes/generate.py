from fastapi import APIRouter, Depends

from ..prompt_engine import build_variation_prompt
from ..provider_client import ProviderClient
from ..schemas import GenerateRequest, GeneratedImage
from ..seed import resolve_seed
from .deps import get_provider_client

router = APIRouter()


@router.post("/api/generate", response_model=GeneratedImage)
async def generate(
    body: GenerateRequest,
    client: ProviderClient = Depends(get_provider_client),
) -> GeneratedImage:
    seed = resolve_seed(body.seed)

    prompt = await build_variation_prompt(
        client, body.text_model, body.base_prompt, body.remix_phrases, body.creativity_level
    )

    image_base64, mime_type, actual_width, actual_height = await client.generate_image(
        body.image_model, prompt, body.width, body.height, seed
    )

    return GeneratedImage(
        image_base64=image_base64,
        mime_type=mime_type,
        prompt=prompt,
        model=body.image_model,
        text_model=body.text_model,
        width=actual_width,
        height=actual_height,
        seed=seed,
        creativity_level=body.creativity_level,
    )
