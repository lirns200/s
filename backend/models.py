from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    telegram_id = Column(String, unique=True, index=True)
    username = Column(String, nullable=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    balance = Column(Float, default=0.0)
    streak = Column(Integer, default=0)
    referral_code = Column(String, unique=True, index=True)
    referred_by = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    subscriptions = relationship("Subscription", back_populates="user")
    tap_sessions = relationship("TapSession", back_populates="user")
    referrals = relationship("Referral", back_populates="user")
    transactions = relationship("Transaction", back_populates="user")

class Subscription(Base):
    __tablename__ = "subscriptions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    vless_key = Column(String)
    start_date = Column(DateTime, default=datetime.utcnow)
    end_date = Column(DateTime)
    bonus_seconds = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    
    user = relationship("User", back_populates="subscriptions")

class TapSession(Base):
    __tablename__ = "tap_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(String, index=True)  # YYYY-MM-DD format
    taps = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    completion_time = Column(DateTime, nullable=True)
    reward_claimed = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="tap_sessions")

class Referral(Base):
    __tablename__ = "referrals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    referred_user_id = Column(Integer)
    taps = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    bonus_claimed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="referrals")

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float)
    type = Column(String)  # topup, purchase, refund
    description = Column(String)
    payment_method = Column(String, nullable=True)
    promo_code = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="transactions")
