from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from ...database import get_db
from ...models import SupportTicket
from ...api.deps import get_current_user

router = APIRouter()

class TicketIn(BaseModel):
    category: str
    description: str

@router.get("/")
async def list_tickets(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(SupportTicket).where(SupportTicket.user_id == user.id))).scalars().all()
    return [{"id": t.id, "category": t.category, "status": t.status, "created_at": t.created_at.isoformat()} for t in rows]

@router.post("/")
async def create_ticket(body: TicketIn, user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    t = SupportTicket(user_id=user.id, category=body.category, description=body.description)
    db.add(t)
    await db.commit()
    return {"ticket_id": t.id, "status": t.status}