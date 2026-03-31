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

# Pricing Tiers
PLANS = {
    "free": {
        "name": "Free",
        "price": 0,
        "songsPerMonth": 10,
        "features": [
            "10 songs per month",
            "Basic features",
            "Watermarked downloads",
            "Community support"
        ]
    },
    "pro": {
        "name": "Pro",
        "price": 9.99,
        "songsPerMonth": 100,
        "features": [
            "100 songs per month",
            "All AI features (DNA, Mood, Video-to-Song)",
            "Watermark-free downloads",
            "AI Marketing Assistant",
            "Distribution (2 platforms)",
            "Priority support"
        ]
    },
    "premium": {
        "name": "Premium",
        "price": 29.99,
        "songsPerMonth": -1,  # Unlimited
        "features": [
            "Unlimited songs",
            "All features + Priority generation",
            "Distribution (all platforms)",
            "Advanced analytics",
            "API access",
            "Dedicated support",
            "Custom artist DNA training"
        ]
    }
}

class Subscription(BaseModel):
    id: str
    userId: str
    plan: str  # "free", "pro", "premium"
    status: str  # "active", "canceled", "expired"
    currentPeriodStart: str
    currentPeriodEnd: str
    songsUsedThisMonth: int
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
            "songsUsedThisMonth": 0,
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "updatedAt": datetime.now(timezone.utc).isoformat()
        }
        await db.subscriptions.insert_one(subscription)
    
    # Add plan details
    plan_details = PLANS.get(subscription["plan"], PLANS["free"])
    subscription["planDetails"] = plan_details
    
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
    
    await db.subscriptions.update_one(
        {"userId": user_id},
        {
            "$set": {
                "plan": update.plan,
                "currentPeriodEnd": new_period_end.isoformat(),
                "updatedAt": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    updated_subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    updated_subscription["planDetails"] = PLANS[update.plan]
    
    return updated_subscription

@router.post("/user/{user_id}/track-usage")
async def track_song_usage(user_id: str):
    """Increment song usage for current month"""
    
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    # Check if we need to reset usage (new month)
    current_period_end = datetime.fromisoformat(subscription["currentPeriodEnd"].replace('Z', '+00:00'))
    
    if datetime.now(timezone.utc) > current_period_end:
        # Reset usage and extend period
        await db.subscriptions.update_one(
            {"userId": user_id},
            {
                "$set": {
                    "songsUsedThisMonth": 1,
                    "currentPeriodStart": datetime.now(timezone.utc).isoformat(),
                    "currentPeriodEnd": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
    else:
        # Increment usage
        await db.subscriptions.update_one(
            {"userId": user_id},
            {
                "$inc": {"songsUsedThisMonth": 1},
                "$set": {"updatedAt": datetime.now(timezone.utc).isoformat()}
            }
        )
    
    return {"message": "Usage tracked"}

@router.get("/user/{user_id}/can-create")
async def can_create_song(user_id: str):
    """Check if user can create a new song (within limits)"""
    
    subscription = await db.subscriptions.find_one({"userId": user_id}, {"_id": 0})
    
    if not subscription:
        return {"canCreate": True, "reason": "No subscription found, allowing creation"}
    
    plan = subscription["plan"]
    songs_used = subscription["songsUsedThisMonth"]
    limit = PLANS[plan]["songsPerMonth"]
    
    # Unlimited (-1) or within limit
    if limit == -1:
        return {
            "canCreate": True,
            "plan": plan,
            "songsUsed": songs_used,
            "limit": "unlimited"
        }
    
    if songs_used >= limit:
        return {
            "canCreate": False,
            "plan": plan,
            "songsUsed": songs_used,
            "limit": limit,
            "reason": f"Monthly limit reached ({limit} songs)"
        }
    
    return {
        "canCreate": True,
        "plan": plan,
        "songsUsed": songs_used,
        "limit": limit,
        "remaining": limit - songs_used
    }
