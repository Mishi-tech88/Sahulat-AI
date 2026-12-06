import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Numeric, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from ..database import Base


class Payment(Base):
    """Historical imported payment. Fraud flags are preserved."""
    __tablename__ = "payments"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str | None] = mapped_column(
        ForeignKey("bookings.id"), nullable=True, index=True
    )
    amount: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    method: Mapped[str | None] = mapped_column(String(50), nullable=True)
    status: Mapped[str | None] = mapped_column(String(50), nullable=True)
    fraud_flag: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_historical: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)