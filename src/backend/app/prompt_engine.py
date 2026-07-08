import random

from .provider_client import ProviderClient


async def build_variation_prompt(
    client: ProviderClient,
    text_model: str,
    base_prompt: str,
    remix_phrases: list[str],
    creativity_level: str,
) -> str:
    if remix_phrases:
        k = random.randint(1, min(3, len(remix_phrases)))
        subset = random.sample(remix_phrases, k)
    else:
        subset = []

    return await client.expand_prompt(text_model, base_prompt, subset, creativity_level)
