import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Numeric, Enum, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base

class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    reference: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"), index=True)
    service_id: Mapped[str] = mapped_column(ForeignKey("services.id"))
    slot_start: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    slot_end: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    status: Mapped[str] = mapped_column(Enum("pending", "confirmed", "completed", "cancelled", "no_show", name="booking_status"), default="pending")
    price_quoted: Mapped[float] = mapped_column(Numeric(10, 2))
    is_historical: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)