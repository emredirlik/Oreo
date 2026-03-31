from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
import os
from uuid import uuid4

router = APIRouter(prefix="/api/subscription")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME', 'suno_clone')
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Pricing Tiers (Credit-based system with 20% profit margin)
# Base costs (estimated): Song=$0.10, Video=$0.20, Distribution=$0.05
# With 20% markup: Song=$0.12, Video=$0.24, Distribution=$0.06
PLANS = {
    "free": {
        "name": "Free",
        "price": 0,
        "credits": 10,
        "features": [
            "10 kredi/ay (10 şarkı)",
            "Temel özellikler",
            "Filigran",
            "Community support"
        ]
    },
    "pro": {
        "name": "Pro",
        "price": 15.99,
        "credits": 100,
        "features": [
            "100 kredi/ay",
            "Tüm AI özellikleri (DNA, Mood, Video-to-Song)",
            "Filigransız indirme",
            "AI Marketing Assistant",
            "Distribution (2 platform)",
            "Priority support"
        ]
    },
    "premium": {
        "name": "Premium",
        "price": 69.99,
        "credits": 500,
        "features": [
            "500 kredi/ay",
            "Tüm özellikler + Öncelikli üretim",
            "Distribution (tüm platformlar)",
            "Gelişmiş analytics",
            "API erişimi",
            "Dedicated support",
            "Özel artist DNA training"
        ]
    }
}

# Credit costs per action
CREDIT_COSTS = {
    "song_simple": 1,      # Simple song generation
    "song_custom": 2,      # Custom song with advanced features
    "video": 5,            # Video generation
    "distribution": 3      # Distribution to platforms
}

class Subscription(BaseModel):
    id: str
    userId: str
    plan: str  # "free", "pro", "premium"
    status: str  # "active", "canceled", "expired"
    currentPeriodStart: str
    currentPeriodEnd: str
    creditsUsed: int  # Changed from songsUsedThisMonth
    creditsTotal: int  # Total credits for this plan
    createdAt: str
    updatedAt: str

class SubscriptionUpdate(BaseModel):
    plan: str

@router.get("/plans")
async def get_plans():
    """Get all available pricing plans"""
    return {"plans": PLANS}

@router.get("/user/{user_id}")
async def get_user_subscription(user_id: str):
    """Get user's current subscription"""
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        # Create default free subscription
        subscription = {
            "id": str(uuid4()),
            "userId": user_id,
            "plan": "free",
            "status": "active",
            "currentPeriodStart": datetime.now(timezone.utc).isoformat(),
            "currentPeriodEnd": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
            "creditsUsed": 0,
            "creditsTotal": PLANS["free"]["credits"],
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "updatedAt": datetime.now(timezone.utc).isoformat()
        }
        await db.subscriptions.insert_one(subscription)
    
    # Add plan details
    plan_details = PLANS.get(subscription["plan"], PLANS["free"])
    subscription["planDetails"] = plan_details
    subscription["creditsRemaining"] = subscription.get("creditsTotal", 0) - subscription.get("creditsUsed", 0)
    
    return subscription

@router.post("/user/{user_id}/upgrade")
async def upgrade_subscription(user_id: str, update: SubscriptionUpdate):
    """Upgrade/downgrade user subscription"""
    
    if update.plan not in PLANS:
        raise HTTPException(status_code=400, detail="Invalid plan")
    
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    # Update subscription
    new_period_end = datetime.now(timezone.utc) + timedelta(days=30)
    new_credits = PLANS[update.plan]["credits"]
    
    await db.subscriptions.update_one(
        {"userId": user_id},
        {
            "$set": {
                "plan": update.plan,
                "creditsTotal": new_credits,
                "creditsUsed": 0,  # Reset on upgrade
                "currentPeriodEnd": new_period_end.isoformat(),
                "updatedAt": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    updated_subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    updated_subscription["planDetails"] = PLANS[update.plan]
    updated_subscription["creditsRemaining"] = new_credits
    
    return updated_subscription

@router.post("/user/{user_id}/use-credits")
async def use_credits(user_id: str, credits: int = 1):
    """Deduct credits for an action"""
    
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    # Check if we need to reset credits (new month)
    current_period_end = datetime.fromisoformat(subscription["currentPeriodEnd"].replace('Z', '+00:00'))
    
    if datetime.now(timezone.utc) > current_period_end:
        # Reset credits and extend period
        plan_credits = PLANS[subscription["plan"]]["credits"]
        await db.subscriptions.update_one(
            {"userId": user_id},
            {
                "$set": {
                    "creditsUsed": credits,
                    "creditsTotal": plan_credits,
                    "currentPeriodStart": datetime.now(timezone.utc).isoformat(),
                    "currentPeriodEnd": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
    else:
        # Deduct credits
        new_used = subscription.get("creditsUsed", 0) + credits
        await db.subscriptions.update_one(
            {"userId": user_id},
            {
                "$set": {
                    "creditsUsed": new_used,
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
    
    return {"message": f"{credits} credits used"}

@router.get("/user/{user_id}/can-create")
async def can_create(user_id: str, credits_needed: int = 1):
    """Check if user has enough credits"""
    
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        return {"canCreate": True, "reason": "No subscription found, allowing creation"}
    
    plan = subscription["plan"]
    credits_used = subscription.get("creditsUsed", 0)
    credits_total = subscription.get("creditsTotal", PLANS[plan]["credits"])
    credits_remaining = credits_total - credits_used
    
    if credits_remaining >= credits_needed:
        return {
            "canCreate": True,
            "plan": plan,
            "creditsUsed": credits_used,
            "creditsTotal": credits_total,
            "creditsRemaining": credits_remaining
        }
    
    return {
        "canCreate": False,
        "plan": plan,
        "creditsUsed": credits_used,
        "creditsTotal": credits_total,
        "creditsRemaining": credits_remaining,
        "reason": f"Insufficient credits. Need {credits_needed}, have {credits_remaining}"
    }

@router.get("/credit-costs")
async def get_credit_costs():
    """Get credit costs for different actions"""
    return {"costs": CREDIT_COSTS}
