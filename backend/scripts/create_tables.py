"""Create all DB tables from SQLAlchemy models."""
import asyncio
import sys
from pathlib import Path

# Ensure `app` package is importable when running this file directly
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import engine, Base
import app.models  # noqa: F401 — registers every model


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Tables created")


if __name__ == "__main__":
    asyncio.run(main())
    