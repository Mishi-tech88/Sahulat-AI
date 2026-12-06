from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from jose import jwt
from datetime import datetime, timedelta
from ...database import get_db
from ...models import User, Wallet
from ...schemas.auth import RegisterIn, LoginIn, TokenOut
from ...services.auth_service import hash_password, verify_password
from ...config import settings

router = APIRouter()
ALGORITHM = "HS256"

def make_token(user_id: str) -> str:
    exp = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": user_id, "exp": exp}, settings.SECRET_KEY, algorithm=ALGORITHM)

@router.post("/register", response_model=TokenOut)
async def register(body: RegisterIn, db: AsyncSession = Depends(get_db)):
    existing = (await db.execute(select(User).where(User.email == body.email))).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        preferred_language=body.preferred_language,
    )
    db.add(user)
    await db.flush()
    db.add(Wallet(user_id=user.id, balance=10000.0))  # starter balance for demo
    await db.commit()
    await db.refresh(user)

    return TokenOut(
        access_token=make_token(user.id),
        user={"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role},
    )

@router.post("/login", response_model=TokenOut)
async def login(body: LoginIn, db: AsyncSession = Depends(get_db)):
    user = (await db.execute(select(User).where(User.email == body.email))).scalar_one_or_none()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return TokenOut(
        access_token=make_token(user.id),
        user={"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role},
    )