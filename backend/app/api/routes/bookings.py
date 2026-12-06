from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ...database import get_db
from ...models import Booking
from ...api.deps import get_current_user
from ...schemas.booking import BookingOut

router = APIRouter()

@router.get("/", response_model=list[BookingOut])
async def my_bookings(
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rows = (await db.execute(select(Booking).where(Booking.user_id == user.id).order_by(Booking.created_at.desc()))).scalars().all()
    return rows

@router.get("/{booking_id}", response_model=BookingOut)
async def get_booking(
    booking_id: str,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(404, "Not found")
    if booking.user_id != user.id and user.role != "admin":
        raise HTTPException(403, "Forbidden")
    return booking

@router.post("/{booking_id}/cancel")
async def cancel_booking(
    booking_id: str,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(404, "Not found")
    if booking.user_id != user.id and user.role != "admin":
        raise HTTPException(403, "Forbidden")
    if booking.status not in ("pending", "confirmed"):
        raise HTTPException(400, f"Cannot cancel booking with status {booking.status}")
    booking.status = "cancelled"
    await db.commit()
    return {"status": "cancelled", "reference": booking.reference}