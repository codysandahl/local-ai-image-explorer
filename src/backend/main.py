from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.creativity_levels import load_levels
from app.errors import ProviderError
from app.routes import generate, health, models

settings = get_settings()
load_levels()

app = FastAPI(title="Local AI Image Explorer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ProviderError)
async def provider_error_handler(request: Request, exc: ProviderError) -> JSONResponse:
    return JSONResponse(
        status_code=502,
        content={"code": exc.code, "stage": exc.stage, "message": exc.message},
    )


app.include_router(health.router)
app.include_router(models.router)
app.include_router(generate.router)
