from functools import lru_cache

from ..config import get_settings
from ..provider_client import ProviderClient


@lru_cache
def get_provider_client() -> ProviderClient:
    return ProviderClient(get_settings())
