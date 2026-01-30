from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import secrets
import string

from database import get_db, init_db
from models import User, Subscription, TapSession, Referral, Transaction
from schemas import UserCreate, UserResponse, TapUpdate, SubscriptionCreate, TopUpRequest, TransactionResponse

app = FastAPI(title="БелкаVPN API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

def generate_referral_code():
    return ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))

def generate_vless_key():
    return f"vless://{secrets.token_urlsafe(32)}@belka-vpn.server.com:443?encryption=none&security=tls&sni=belka-vpn.server.com&type=ws&host=belka-vpn.server.com&path=%2Fws#БелкаVPN"

@app.get("/api/health")
def health_check():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

# User endpoints
@app.post("/api/users", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.telegram_id == user.telegram_id).first()
    if existing:
        return existing
    
    referral_code = generate_referral_code()
    new_user = User(
        telegram_id=user.telegram_id,
        username=user.username,
        first_name=user.first_name,
        last_name=user.last_name,
        referral_code=referral_code,
        referred_by=user.referred_by,
        balance=0.0  # Starting balance
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/api/users/{telegram_id}", response_model=UserResponse)
def get_user(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Tap endpoints
@app.get("/api/taps/{telegram_id}")
def get_tap_session(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    today = datetime.now().strftime("%Y-%m-%d")
    session = db.query(TapSession).filter(
        TapSession.user_id == user.id,
        TapSession.date == today
    ).first()
    
    if not session:
        session = TapSession(user_id=user.id, date=today)
        db.add(session)
        db.commit()
        db.refresh(session)
    
    return {
        "taps": session.taps,
        "completed": session.completed,
        "completion_time": session.completion_time,
        "streak": user.streak
    }

@app.post("/api/taps/{telegram_id}")
def update_taps(telegram_id: str, tap_data: TapUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    today = datetime.now().strftime("%Y-%m-%d")
    session = db.query(TapSession).filter(
        TapSession.user_id == user.id,
        TapSession.date == today
    ).first()
    
    if not session:
        session = TapSession(user_id=user.id, date=today)
        db.add(session)
    
    session.taps = tap_data.taps
    session.completed = tap_data.completed
    if tap_data.completion_time:
        session.completion_time = tap_data.completion_time
    
    db.commit()
    return {"success": True}

@app.post("/api/taps/{telegram_id}/claim")
def claim_tap_reward(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    today = datetime.now().strftime("%Y-%m-%d")
    session = db.query(TapSession).filter(
        TapSession.user_id == user.id,
        TapSession.date == today
    ).first()
    
    if not session or not session.completed or session.reward_claimed:
        raise HTTPException(status_code=400, detail="Cannot claim reward")
    
    # Add bonus to subscription
    subscription = db.query(Subscription).filter(
        Subscription.user_id == user.id,
        Subscription.is_active == True
    ).first()
    
    if subscription:
        subscription.bonus_seconds += 29 * 3600  # 29 hours
    
    session.reward_claimed = True
    user.streak += 1
    
    db.commit()
    return {"success": True, "bonus_seconds": 29 * 3600}

# Subscription endpoints
@app.get("/api/subscriptions/{telegram_id}")
def get_subscription(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    subscription = db.query(Subscription).filter(
        Subscription.user_id == user.id,
        Subscription.is_active == True
    ).first()
    
    if not subscription:
        return None
    
    return {
        "vless_key": subscription.vless_key,
        "end_date": subscription.end_date,
        "bonus_seconds": subscription.bonus_seconds
    }

@app.post("/api/subscriptions/{telegram_id}")
def create_subscription(telegram_id: str, sub_data: SubscriptionCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.balance < sub_data.price:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Deduct from balance
    user.balance -= sub_data.price
    
    # Check existing subscription
    existing = db.query(Subscription).filter(
        Subscription.user_id == user.id,
        Subscription.is_active == True
    ).first()
    
    if existing:
        # Extend existing
        existing.end_date += timedelta(days=sub_data.days)
    else:
        # Create new
        vless_key = generate_vless_key()
        new_sub = Subscription(
            user_id=user.id,
            vless_key=vless_key,
            end_date=datetime.now() + timedelta(days=sub_data.days)
        )
        db.add(new_sub)
    
    # Add transaction
    transaction = Transaction(
        user_id=user.id,
        amount=-sub_data.price,
        type="purchase",
        description=f"Подписка на {sub_data.days} дней"
    )
    db.add(transaction)
    
    db.commit()
    return {"success": True}

@app.delete("/api/subscriptions/{telegram_id}")
def delete_subscription(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    subscription = db.query(Subscription).filter(
        Subscription.user_id == user.id,
        Subscription.is_active == True
    ).first()
    
    if subscription:
        subscription.is_active = False
        db.commit()
    
    return {"success": True}

# Balance endpoints
@app.post("/api/balance/{telegram_id}/topup")
def topup_balance(telegram_id: str, topup: TopUpRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.balance += topup.amount
    
    transaction = Transaction(
        user_id=user.id,
        amount=topup.amount,
        type="topup",
        description="Пополнение баланса",
        payment_method=topup.payment_method,
        promo_code=topup.promo_code
    )
    db.add(transaction)
    db.commit()
    
    return {"success": True, "new_balance": user.balance}

# Referral endpoints
@app.get("/api/referrals/{telegram_id}")
def get_referrals(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get real referrals only
    real_referrals = db.query(Referral).filter(Referral.user_id == user.id).all()
    
    referrals_list = [
        {
            "id": r.id,
            "taps": r.taps,
            "completed": r.completed,
            "bonus_claimed": r.bonus_claimed
        }
        for r in real_referrals
    ]
    
    return {
        "referral_code": user.referral_code,
        "referral_link": f"https://t.me/your_bot?start={user.referral_code}",
        "referrals": referrals_list
    }

# Transactions
@app.get("/api/transactions/{telegram_id}", response_model=list[TransactionResponse])
def get_transactions(telegram_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    transactions = db.query(Transaction).filter(
        Transaction.user_id == user.id
    ).order_by(Transaction.created_at.desc()).all()
    
    return transactions

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
