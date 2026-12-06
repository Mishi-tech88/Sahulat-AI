from pydantic import BaseModel
from datetime import datetime

class BookingCreateIn(BaseModel):
    provider_id: str
    service_id: str
    slot_id: str
    price: float

class BookingOut(BaseModel):
    id: str
    reference: str
    status: str
    slot_start: datetime
    slot_end: datetime
    price_quoted: float

    class Config:
        from_attributes = True