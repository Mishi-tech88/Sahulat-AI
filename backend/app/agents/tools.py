from langchain_core.tools import tool
from sqlalchemy import select, and_
from datetime import datetime, timedelta
import uuid


# These are bound to a session per request via a factory
def make_tools(db, user_id: str):

    @tool
    async def search_providers(service_query: str, area: str | None = None):
        """Search providers by service name and optional area."""
        from ..models import Provider, Service, ProviderService
        stmt = select(Provider).join(ProviderService).join(Service).where(
            Service.name.ilike(f"%{service_query}%")
        )
        if area:
            stmt = stmt.where(Provider.area.ilike(f"%{area}%"))
        result = await db.execute(stmt)
        providers = result.scalars().all()
        return [
            {"id": p.id, "name": p.name, "area": p.area,
             "rating": float(p.rating or 0), "category": p.category}
            for p in providers
        ]

    @tool
    async def check_availability(provider_id: str, date_str: str):
        """Check actual available slots for a provider on a date (YYYY-MM-DD)."""
        from ..models import ProviderAvailability
        target = datetime.strptime(date_str, "%Y-%m-%d").date()
        stmt = select(ProviderAvailability).where(
            and_(
                ProviderAvailability.provider_id == provider_id,
                ProviderAvailability.avail_date == target,   # ← FIXED
                ProviderAvailability.is_booked == False,
            )
        )
        result = await db.execute(stmt)
        slots = result.scalars().all()
        return [
            {"slot_id": s.id,
             "start": s.start_time.isoformat(),
             "end": s.end_time.isoformat()}
            for s in slots
        ]

    @tool
    async def create_booking(provider_id: str, service_id: str, slot_id: str, price: float):
        """Create a booking ONLY after explicit user confirmation. Uses a transaction."""
        from ..models import Booking, ProviderAvailability
        async with db.begin_nested():
            slot = await db.get(ProviderAvailability, slot_id, with_for_update=True)
            if not slot or slot.is_booked:
                return {"error": "SLOT_UNAVAILABLE"}
            slot.is_booked = True
            ref = f"SAH-{uuid.uuid4().hex[:8].upper()}"
            booking = Booking(
                reference=ref,
                user_id=user_id,
                provider_id=provider_id,
                service_id=service_id,
                slot_start=slot.start_time,
                slot_end=slot.end_time,
                status="confirmed",
                price_quoted=price,
            )
            db.add(booking)
        await db.commit()
        return {"booking_id": booking.id, "reference": ref, "status": "confirmed"}

    @tool
    async def get_wallet_balance():
        """Return the user's current wallet balance."""
        from ..models import Wallet
        stmt = select(Wallet).where(Wallet.user_id == user_id)
        result = await db.execute(stmt)
        wallet = result.scalar_one_or_none()
        return {"balance": float(wallet.balance) if wallet else 0.0, "currency": "PKR"}

    @tool
    async def charge_wallet(booking_id: str, amount: float):
        """Debit the wallet for a booking. Requires prior explicit confirmation."""
        from ..models import Wallet, WalletTransaction
        async with db.begin_nested():
            wallet = (await db.execute(
                select(Wallet).where(Wallet.user_id == user_id).with_for_update()
            )).scalar_one()
            if wallet.balance < amount:
                return {"error": "INSUFFICIENT_FUNDS", "balance": float(wallet.balance)}
            wallet.balance -= amount
            tx = WalletTransaction(
                wallet_id=wallet.id,
                booking_id=booking_id,
                amount=-amount,
                tx_type="debit",
                status="completed",
                reference=f"TX-{uuid.uuid4().hex[:12].upper()}",
            )
            db.add(tx)
        await db.commit()
        return {"status": "completed", "new_balance": float(wallet.balance), "tx_ref": tx.reference}

    @tool
    async def retrieve_policy(query: str):
        """Retrieve relevant policy sections from the FAQ file."""
        from ..rag.retriever import policy_retriever
        return await policy_retriever.search(query)

    @tool
    async def create_support_ticket(category: str, description: str, urgent: bool = False):
        """Create a support ticket for human follow-up."""
        from ..models import SupportTicket
        ticket = SupportTicket(
            id=str(uuid.uuid4()),
            user_id=user_id,
            category=category,
            description=description,
            status="escalated" if urgent else "open",
        )
        db.add(ticket)
        await db.commit()
        return {"ticket_id": ticket.id, "status": ticket.status}

    return [
        search_providers,
        check_availability,
        create_booking,
        get_wallet_balance,
        charge_wallet,
        retrieve_policy,
        create_support_ticket,
    ]