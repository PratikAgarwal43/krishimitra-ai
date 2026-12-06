from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.routers import advisory, auth, chat, disease, locations, mandi, weather

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        init_db()
    except Exception as exc:
        print(f"[WARN] Database initialization deferred/failed: {exc}")
    yield


app = FastAPI(
    title="KrishiMitra AI API",
    version="2.0.0",
    description="Smart agriculture platform backend for Indian farmers",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(locations.router)
app.include_router(weather.router)
app.include_router(mandi.router)
app.include_router(disease.router)
app.include_router(advisory.router)
app.include_router(chat.router)


@app.get("/")
@app.get("/health")
def health_check():
    return {"status": "ok", "service": "krishimitra-api", "version": "2.0.0"}
