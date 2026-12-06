from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...database import get_db
from ...models import Provider, Service, ProviderService
from ...api.deps import get_current_user

router = APIRouter()

@router.get("/search")
async def search(
    q: str = Query(..., min_length=1),
    area: str | None = None,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    stmt = select(Provider).join(ProviderService).join(Service).where(Service.name.ilike(f"%{q}%"))
    if area:
        stmt = stmt.where(Provider.area.ilike(f"%{area}%"))
    rows = (await db.execute(stmt)).scalars().all()
    return [
        {"id": p.id, "name": p.name, "area": p.area, "category": p.category,
         "rating": float(p.rating) if p.rating is not None else None}
        for p in rows
    ]