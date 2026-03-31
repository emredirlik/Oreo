from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import os
from uuid import uuid4

router = APIRouter(prefix="/api")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME', 'suno_clone')
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Pydantic Models
class SocialLinks(BaseModel):
    twitter: Optional[str] = ""
    instagram: Optional[str] = ""
    youtube: Optional[str] = ""
    spotify: Optional[str] = ""

class UserProfile(BaseModel):
    userId: str
    username: str
    bio: str = ""
    avatar: str = ""
    socialLinks: SocialLinks = SocialLinks()
    totalSongs: int = 0
    totalLikes: int = 0
    favorites: List[str] = []

class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None
    socialLinks: Optional[SocialLinks] = None

# Get User Profile
@router.get("/users/profile/{user_id}", response_model=UserProfile)
async def get_user_profile(user_id: str):
    """Get user profile"""
    profile = await db.users.find_one({"userId": user_id}, {"_id": 0})
    
    if not profile:
        # Create default profile
        default_profile = {
            "userId": user_id,
            "username": f"User_{user_id[:8]}",
            "bio": "",
            "avatar": f"https://ui-avatars.com/api/?name={user_id[:8]}&background=ec4899&color=fff&size=200",
            "socialLinks": {
                "twitter": "",
                "instagram": "",
                "youtube": "",
                "spotify": ""
            },
            "totalSongs": 0,
            "totalLikes": 0,
            "favorites": []
        }
        await db.users.insert_one(default_profile)
        return default_profile
    
    return profile

# Update User Profile
@router.put("/users/profile/{user_id}", response_model=UserProfile)
async def update_user_profile(user_id: str, profile_update: ProfileUpdate):
    """Update user profile"""
    existing = await db.users.find_one({"userId": user_id}, {"_id": 0})
    
    if not existing:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = {}
    if profile_update.username:
        update_data["username"] = profile_update.username
    if profile_update.bio is not None:
        update_data["bio"] = profile_update.bio
    if profile_update.avatar:
        update_data["avatar"] = profile_update.avatar
    if profile_update.socialLinks:
        update_data["socialLinks"] = profile_update.socialLinks.dict()
    
    if update_data:
        await db.users.update_one({"userId": user_id}, {"$set": update_data})
    
    updated_profile = await db.users.find_one({"userId": user_id}, {"_id": 0})
    return updated_profile

# Like Song
@router.post("/songs/{song_id}/like")
async def like_song(song_id: str, user_id: str = "guest_user"):
    """Like a song"""
    song = await db.songs.find_one({"id": song_id}, {"_id": 0})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    # Check if already liked
    if "likedBy" not in song:
        song["likedBy"] = []
    
    if user_id in song["likedBy"]:
        raise HTTPException(status_code=400, detail="Already liked")
    
    # Add like
    await db.songs.update_one(
        {"id": song_id},
        {
            "$push": {"likedBy": user_id},
            "$inc": {"likes": 1}
        }
    )
    
    return {"message": "Song liked", "likes": song.get("likes", 0) + 1}

# Unlike Song
@router.delete("/songs/{song_id}/like")
async def unlike_song(song_id: str, user_id: str = "guest_user"):
    """Unlike a song"""
    song = await db.songs.find_one({"id": song_id}, {"_id": 0})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    # Check if liked
    if "likedBy" not in song or user_id not in song["likedBy"]:
        raise HTTPException(status_code=400, detail="Not liked yet")
    
    # Remove like
    await db.songs.update_one(
        {"id": song_id},
        {
            "$pull": {"likedBy": user_id},
            "$inc": {"likes": -1}
        }
    )
    
    return {"message": "Song unliked", "likes": max(0, song.get("likes", 1) - 1)}

# Check if user liked song
@router.get("/songs/{song_id}/liked")
async def check_if_liked(song_id: str, user_id: str = "guest_user"):
    """Check if user has liked a song"""
    song = await db.songs.find_one({"id": song_id}, {"_id": 0, "likedBy": 1})
    if not song:
        return {"liked": False}
    
    liked = user_id in song.get("likedBy", [])
    return {"liked": liked}

# Add to Favorites
@router.post("/users/{user_id}/favorites/{song_id}")
async def add_to_favorites(user_id: str, song_id: str):
    """Add song to favorites"""
    # Check if song exists
    song = await db.songs.find_one({"id": song_id}, {"_id": 0})
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    # Add to favorites
    await db.users.update_one(
        {"userId": user_id},
        {"$addToSet": {"favorites": song_id}},
        upsert=True
    )
    
    return {"message": "Added to favorites"}

# Remove from Favorites
@router.delete("/users/{user_id}/favorites/{song_id}")
async def remove_from_favorites(user_id: str, song_id: str):
    """Remove song from favorites"""
    await db.users.update_one(
        {"userId": user_id},
        {"$pull": {"favorites": song_id}}
    )
    
    return {"message": "Removed from favorites"}

# Get Favorite Songs
@router.get("/users/{user_id}/favorites")
async def get_favorites(user_id: str):
    """Get user's favorite songs"""
    user = await db.users.find_one({"userId": user_id}, {"_id": 0, "favorites": 1})
    
    if not user or "favorites" not in user:
        return []
    
    # Fetch favorite songs
    favorite_ids = user["favorites"]
    songs = await db.songs.find({"id": {"$in": favorite_ids}}, {"_id": 0}).to_list(1000)
    
    return songs
