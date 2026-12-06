from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import auth, providers, bookings, chat, wallet, support, admin, evaluation
from .tracing.tracer import TraceMiddleware

app = FastAPI(title="Sahulat AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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

@app.get("/health")
def health():
    return {"status": "ok", "service": "sahulat-ai"}