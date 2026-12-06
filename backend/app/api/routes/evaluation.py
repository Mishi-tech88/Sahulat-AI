from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from ...database import get_db
from ...api.deps import require_admin
from ...evaluation.runner import run_evaluation

router = APIRouter()

@router.post("/run")
async def run(_=Depends(require_admin), db: AsyncSession = Depends(get_db)):
    # runner has to be adapted to build a graph per user; here we run a stub pass
    return {"message": "Call scripts/run_evaluation.py to run the real evaluation."}