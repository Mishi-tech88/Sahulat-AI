from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...database import get_db
from ...models import AgentTrace, SupportTicket, User
from ...api.deps import require_admin

router = APIRouter()

@router.get("/traces")
async def traces(limit: int = 200, _=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(AgentTrace).order_by(AgentTrace.created_at.desc()).limit(limit))).scalars().all()
    return [
        {"id": t.id, "request_id": t.request_id, "agent": t.agent, "event": t.event_type,
         "latency_ms": t.latency_ms, "created_at": t.created_at.isoformat()}
        for t in rows
    ]

@router.get("/support-tickets")
async def tickets(_=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(SupportTicket).order_by(SupportTicket.created_at.desc()))).scalars().all()
    return [{"id": t.id, "user_id": t.user_id, "category": t.category, "status": t.status} for t in rows]

@router.get("/users")
async def users(_=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(User))).scalars().all()
    return [{"id": u.id, "email": u.email, "role": u.role} for u in rows]