from fastapi import APIRouter, HTTPException, Request, Depends
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
from bson import ObjectId
from typing import Optional
import os

router = APIRouter(prefix="/api/admin")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME', 'test_database')
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Import auth helper
from routes.auth import get_current_user

# Admin Check Dependency
async def require_admin(request: Request):
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# Models
class UpdateUserPlanRequest(BaseModel):
    plan: str

class BlockUserRequest(BaseModel):
    blocked: bool

# Dashboard Stats
@router.get("/stats")
async def get_admin_stats(admin: dict = Depends(require_admin)):
    """Get admin dashboard statistics"""
    
    # Count users
    total_users = await db.users.count_documents({})
    
    # Count subscriptions by plan
    free_count = await db.subscriptions.count_documents({"plan": "free"})
    pro_count = await db.subscriptions.count_documents({"plan": "pro"})
    premium_count = await db.subscriptions.count_documents({"plan": "premium"})
    
    # Count songs
    total_songs = await db.songs.count_documents({})
    
    # Count artists
    total_artists = await db.artists.count_documents({})
    
    # Calculate revenue (mock)
    revenue = (pro_count * 9.99) + (premium_count * 29.99)
    
    return {
        "users": {
            "total": total_users,
            "free": free_count,
            "pro": pro_count,
            "premium": premium_count
        },
        "content": {
            "songs": total_songs,
            "artists": total_artists
        },
        "revenue": {
            "monthly": round(revenue, 2),
            "currency": "USD"
        }
    }

# Get All Users
@router.get("/users")
async def get_all_users(
    skip: int = 0,
    limit: int = 50,
    admin: dict = Depends(require_admin)
):
    """Get all users with pagination"""
    
    users = await db.users.find(
        {},
        {"_id": 0, "password_hash": 0}
    ).skip(skip).limit(limit).to_list(limit)
    
    # Add subscription info for each user
    for user in users:
        subscription = await db.subscriptions.find_one(
            {"userId": user.get("id", user.get("email"))},
            {"_id": 0}
        )
        user["subscription"] = subscription
    
    total = await db.users.count_documents({})
    
    return {
        "users": users,
        "total": total,
        "skip": skip,
        "limit": limit
    }

# Get Single User
@router.get("/users/{user_id}")
async def get_user_details(
    user_id: str,
    admin: dict = Depends(require_admin)
):
    """Get detailed user information"""
    
    try:
        user = await db.users.find_one(
            {"_id": ObjectId(user_id)},
            {"_id": 0, "password_hash": 0}
        )
    except Exception:
        # Try email lookup
        user = await db.users.find_one(
            {"email": user_id},
            {"_id": 0, "password_hash": 0}
        )
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get subscription
    subscription = await db.subscriptions.find_one(
        {"userId": user.get("id", user.get("email"))},
        {"_id": 0}
    )
    
    # Get songs
    songs = await db.songs.find(
        {"userId": user.get("id", user.get("email"))},
        {"_id": 0}
    ).to_list(100)
    
    return {
        "user": user,
        "subscription": subscription,
        "songs": songs,
        "stats": {
            "total_songs": len(songs),
            "songs_this_month": subscription.get("songsUsedThisMonth", 0) if subscription else 0
        }
    }

# Update User Plan
@router.put("/users/{user_id}/plan")
async def update_user_plan(
    user_id: str,
    request: UpdateUserPlanRequest,
    admin: dict = Depends(require_admin)
):
    """Update user's subscription plan"""
    
    if request.plan not in ["free", "pro", "premium"]:
        raise HTTPException(status_code=400, detail="Invalid plan")
    
    # Find user
    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = await db.users.find_one({"email": user_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_identifier = str(user["_id"])
    
    # Update subscription
    result = await db.subscriptions.update_one(
        {"userId": user_identifier},
        {
            "$set": {
                "plan": request.plan,
                "updatedAt": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    return {"message": f"Plan updated to {request.plan}"}

# Block/Unblock User
@router.put("/users/{user_id}/block")
async def block_user(
    user_id: str,
    request: BlockUserRequest,
    admin: dict = Depends(require_admin)
):
    """Block or unblock a user"""
    
    try:
        result = await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {
                "$set": {
                    "blocked": request.blocked,
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
    except Exception:
        result = await db.users.update_one(
            {"email": user_id},
            {
                "$set": {
                    "blocked": request.blocked,
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    action = "blocked" if request.blocked else "unblocked"
    return {"message": f"User {action} successfully"}

# Get All Songs (Admin View)
@router.get("/songs")
async def get_all_songs(
    skip: int = 0,
    limit: int = 50,
    admin: dict = Depends(require_admin)
):
    """Get all songs across all users"""
    
    songs = await db.songs.find({}, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    total = await db.songs.count_documents({})
    
    return {
        "songs": songs,
        "total": total,
        "skip": skip,
        "limit": limit
    }

# Delete User (Admin)
@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    admin: dict = Depends(require_admin)
):
    """Delete a user and all their data"""
    
    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = await db.users.find_one({"email": user_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_identifier = str(user["_id"])
    
    # Delete user's songs
    await db.songs.delete_many({"userId": user_identifier})
    
    # Delete subscription
    await db.subscriptions.delete_many({"userId": user_identifier})
    
    # Delete user
    await db.users.delete_one({"_id": user["_id"]})
    
    return {"message": "User and all associated data deleted"}
