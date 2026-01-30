from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    telegram_id: str
    username: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    referred_by: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    telegram_id: str
    username: Optional[str]
    first_name: Optional[str]
    last_name: Optional[str]
    balance: float
    streak: int
    referral_code: str
    
    class Config:
        from_attributes = True

class TapUpdate(BaseModel):
    taps: int
    completed: bool
    completion_time: Optional[datetime] = None

class SubscriptionCreate(BaseModel):
    days: int
    price: float

class TopUpRequest(BaseModel):
    amount: float
    payment_method: str
    promo_code: Optional[str] = None

class TransactionResponse(BaseModel):
    id: int
    amount: float
    type: str
    description: str
    created_at: datetime
    
    class Config:
        from_attributes = True
