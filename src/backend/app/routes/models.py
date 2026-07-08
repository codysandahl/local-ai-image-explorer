from fastapi import APIRouter, Depends

from ..config import Settings, get_settings
from ..provider_client import ProviderClient
from ..schemas import ModelsResponse
from .deps import get_provider_client

router = APIRouter()


@router.get("/api/models", response_model=ModelsResponse)
async def get_models(
    client: ProviderClient = Depends(get_provider_client),
    settings: Settings = Depends(get_settings),
) -> ModelsResponse:
    models = await client.list_models()
    hints = settings.image_model_hint_list

    suggested_image = [m for m in models if any(h in m.lower() for h in hints)]
    suggested_text = [m for m in models if m not in suggested_image]

    return ModelsResponse(
        models=models,
        suggested_text_model_ids=suggested_text,
        suggested_image_model_ids=suggested_image,
    )
