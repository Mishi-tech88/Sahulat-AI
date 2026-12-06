"""
Full dataset importer.

Reads every file from data/cleaned/ and writes it into the database.
- Preserves fraud flags on payments
- Marks historical rows with is_historical=True
- Never writes to wallets (wallet balance starts at 0 for new users;
  historical payment totals are NEVER summed into the wallet)
- Idempotent: re-running truncates the import tables first
"""

import asyncio
import logging
from pathlib import Path

import pandas as pd
from sqlalchemy import delete

from ..database import async_session
from ..models import (
    Provider, Service, ProviderService, ProviderAvailability,
    Booking, Payment,
)

logging.basicConfig(level=logging.INFO, format="%(levelname)-7s %(message)s")
log = logging.getLogger("import")

CLEAN = Path(__file__).resolve().parents[3] / "data" / "cleaned"


def _pick(row, *candidates):
    """Return value of first column matching any candidate (case-insensitive)."""
    lower = {c.lower(): c for c in row.index}
    for cand in candidates:
        key = lower.get(cand.lower())
        if key is not None:
            v = row[key]
            if pd.isna(v):
                return None
            return v
    return None


def _to_bool(v) -> bool:
    if v is None:
        return False
    if isinstance(v, bool):
        return v
    return str(v).strip().lower() in {"true", "1", "yes", "y", "t", "flagged"}


async def import_providers(db) -> int:
    p = CLEAN / "providers_clean.csv"
    if not p.exists():
        log.warning("providers_clean.csv missing — skipping")
        return 0
    df = pd.read_csv(p)
    for _, r in df.iterrows():
        pid = _pick(r, "provider_id", "id", "provider_code")
        if not pid:
            continue
        db.add(Provider(
            id=str(pid),
            name=str(_pick(r, "name", "provider_name") or "Unknown"),
            area=_pick(r, "area", "city", "location"),
            category=_pick(r, "category", "type", "service_category"),
            rating=_pick(r, "rating", "avg_rating", "stars"),
            verified=_to_bool(_pick(r, "verified", "is_verified")),
            source=str(_pick(r, "_source", "source") or "csv"),
        ))
    log.info(f"Providers: queued {len(df)} rows")
    return len(df)


async def import_services(db) -> int:
    p = CLEAN / "services_clean.csv"
    if not p.exists():
        log.warning("services_clean.csv missing — skipping")
        return 0
    df = pd.read_csv(p)
    for _, r in df.iterrows():
        sid = _pick(r, "service_id", "id")
        if not sid:
            continue
        db.add(Service(
            id=str(sid),
            name=str(_pick(r, "name", "service_name") or "Service"),
            category=_pick(r, "category", "type"),
            description=_pick(r, "description", "desc"),
            base_price_min=_pick(r, "price_min", "min_price", "base_price_min"),
            base_price_max=_pick(r, "price_max", "max_price", "base_price_max"),
        ))
    log.info(f"Services: queued {len(df)} rows")
    return len(df)


async def import_availability(db) -> int:
    p = CLEAN / "provider_availability_clean.csv"
    if not p.exists():
        log.warning("provider_availability_clean.csv missing — skipping")
        return 0
    df = pd.read_csv(p)
    count = 0
    for _, r in df.iterrows():
        pid = _pick(r, "provider_id", "id")
        if not pid:
            continue
        date_val = _pick(r, "date", "avail_date", "slot_date", "day")
        start = _pick(r, "start_time", "start", "slot_start")
        end = _pick(r, "end_time", "end", "slot_end")
        if not (date_val and start and end):
            continue
        try:
            d = pd.to_datetime(date_val).date()
            s = pd.to_datetime(start).to_pydatetime()
            e = pd.to_datetime(end).to_pydatetime()
        except Exception:
            continue
        db.add(ProviderAvailability(
            id=str(_pick(r, "slot_id", "availability_id", "id") or f"slot-{count}"),
            provider_id=str(pid),
            avail_date=d,
            start_time=s,
            end_time=e,
            is_booked=_to_bool(_pick(r, "is_booked", "booked")),
        ))
        count += 1
    log.info(f"Availability: queued {count} rows")
    return count


async def import_bookings(db) -> int:
    p = CLEAN / "bookings_clean.csv"
    if not p.exists():
        log.warning("bookings_clean.csv missing — skipping")
        return 0
    df = pd.read_csv(p)
    count = 0
    for _, r in df.iterrows():
        bid = _pick(r, "booking_id", "id")
        if not bid:
            continue
        try:
            ss = pd.to_datetime(_pick(r, "slot_start", "start", "booking_date")).to_pydatetime()
            se = pd.to_datetime(_pick(r, "slot_end", "end")).to_pydatetime()
        except Exception:
            continue
        db.add(Booking(
            id=str(bid),
            reference=str(_pick(r, "reference", "booking_ref", "ref") or f"HIST-{bid[:8]}"),
            user_id=str(_pick(r, "user_id", "customer_id") or ""),
            provider_id=str(_pick(r, "provider_id") or ""),
            service_id=str(_pick(r, "service_id") or ""),
            slot_start=ss,
            slot_end=se,
            status=str(_pick(r, "status") or "completed").lower(),
            price_quoted=float(_pick(r, "price", "price_quoted", "amount") or 0),
            is_historical=True,
        ))
        count += 1
    log.info(f"Bookings: queued {count} historical rows")
    return count


async def import_payments(db) -> int:
    p = CLEAN / "payments_clean.csv"
    if not p.exists():
        log.warning("payments_clean.csv missing — skipping")
        return 0
    df = pd.read_csv(p)
    count = 0
    flagged = 0
    for _, r in df.iterrows():
        pid = _pick(r, "payment_id", "id")
        if not pid:
            continue
        fraud = _to_bool(_pick(r, "fraud_flag", "is_fraud", "fraud"))
        if fraud:
            flagged += 1
        db.add(Payment(
            id=str(pid),
            booking_id=_pick(r, "booking_id"),
            amount=float(_pick(r, "amount", "amount_pkr", "total") or 0),
            method=_pick(r, "method", "payment_method"),
            status=_pick(r, "status", "payment_status"),
            fraud_flag=fraud,
            is_historical=True,
        ))
        count += 1
    log.info(f"Payments: queued {count} rows ({flagged} fraud-flagged)")
    return count


async def main():
    async with async_session() as db:
        log.info("Truncating import tables (historical + synthetic)...")
        for model in (Payment, Booking, ProviderAvailability, ProviderService, Service, Provider):
            await db.execute(delete(model))
        await db.commit()

        await import_providers(db)
        await import_services(db)
        await import_availability(db)
        await import_bookings(db)
        await import_payments(db)

        log.info("Committing...")
        await db.commit()
    log.info("✅ Import complete")


if __name__ == "__main__":
    asyncio.run(main())