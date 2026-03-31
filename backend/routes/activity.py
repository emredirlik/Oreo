from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import os
from uuid import uuid4

router = APIRouter(prefix="/api/activity")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME', 'suno_clone')
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

class Activity(BaseModel):
    id: str
    userId: str
    type: str  # "song_created", "artist_created", "song_liked", "distribution_created", etc.
    title: str
    description: str
    metadata: dict
    createdAt: str

class ActivityCreate(BaseModel):
    userId: str
    type: str
    title: str
    description: str
    metadata: dict = {}

@router.post("/log")
async def log_activity(activity: ActivityCreate):
    """Log user activity"""
    try:
        activity_data = {
            "id": str(uuid4()),
            "userId": activity.userId,
            "type": activity.type,
            "title": activity.title,
            "description": activity.description,
            "metadata": activity.metadata,
            "createdAt": datetime.now(timezone.utc).isoformat()
        }
        
        await db.activities.insert_one(activity_data)
        
        return {"message": "Activity logged", "id": activity_data["id"]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to log activity: {str(e)}")

@router.get("/user/{user_id}", response_model=List[Activity])
async def get_user_activities(user_id: str, limit: int = 50):
    """Get user activity timeline"""
    activities = await db.activities.find(
        {"userId": user_id},
        {"_id": 0}
    ).sort("createdAt", -1).limit(limit).to_list(limit)
    
    return activities

@router.get("/recent", response_model=List[Activity])
async def get_recent_activities(limit: int = 20):
    """Get recent platform activities (public feed)"""
    activities = await db.activities.find(
        {},
        {"_id": 0}
    ).sort("createdAt", -1).limit(limit).to_list(limit)
    
    return activities

@router.delete("/user/{user_id}")
async def clear_user_activities(user_id: str):
    """Clear all activities for a user"""
    result = await db.activities.delete_many({"userId": user_id})
    
    return {"message": f"Deleted {result.deleted_count} activities"}
