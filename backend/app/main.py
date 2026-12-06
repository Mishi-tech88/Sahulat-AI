import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .api.routes import auth, providers, bookings, chat, wallet, support, admin, evaluation
from .tracing.tracer import TraceMiddleware

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s %(levelname)-7s %(name)s — %(message)s",
)
log = logging.getLogger("sahulat")

app = FastAPI(
    title="Sahulat AI",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ---------------------------------------------------------------------------
# CORS — explicit origins + regex fallback for localhost
# ---------------------------------------------------------------------------
env_origins = [o.strip() for o in (settings.CORS_ORIGINS or "").split(",") if o.strip()]

# Always include common local origins so dev never breaks
DEFAULT_LOCAL = [
    "http://localhost:5173", "http://127.0.0.1:5173",
    "http://localhost:3000", "http://127.0.0.1:3000",
    "http://localhost:4173", "http://127.0.0.1:4173",
]
allowed_origins = list({*env_origins, *DEFAULT_LOCAL})

log.info("=" * 60)
log.info("CORS allowed origins: %s", allowed_origins)
log.info("=" * 60)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",   # any Vercel preview deploy
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID"],
    max_age=600,
)

app.add_middleware(TraceMiddleware)

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(providers.router, prefix="/api/providers", tags=["Providers"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["Bookings"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(wallet.router, prefix="/api/wallet", tags=["Wallet"])
app.include_router(support.router, prefix="/api/support", tags=["Support"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(evaluation.router, prefix="/api/evaluation", tags=["Evaluation"])


@app.get("/")
def root():
    return {"service": "sahulat-ai", "status": "running", "health": "/health"}


@app.get("/health")
def health():
    return {"status": "ok", "service": "sahulat-ai"}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    log.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})