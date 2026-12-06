from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...database import get_db
from ...models import Wallet, WalletTransaction
from ...api.deps import get_current_user

router = APIRouter()

@router.get("/")
async def get_wallet(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    w = (await db.execute(select(Wallet).where(Wallet.user_id == user.id))).scalar_one_or_none()
    return {"balance": float(w.balance) if w else 0.0, "currency": w.currency if w else "PKR"}

@router.get("/transactions")
async def tx_history(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    w = (await db.execute(select(Wallet).where(Wallet.user_id == user.id))).scalar_one_or_none()
    if not w:
        return []
    rows = (await db.execute(
        select(WalletTransaction).where(WalletTransaction.wallet_id == w.id).order_by(WalletTransaction.created_at.desc())
    )).scalars().all()
    return [
        {"id": t.id, "amount": float(t.amount), "type": t.tx_type,
         "status": t.status, "reference": t.reference, "created_at": t.created_at.isoformat()}
        for t in rows
    ]