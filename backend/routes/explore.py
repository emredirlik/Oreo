from fastapi import APIRouter
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone, timedelta

from models import Song

# Load environment variables
ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

router = APIRouter(prefix="/api/explore", tags=["explore"])

# Database connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
songs_collection = db.songs

def calculate_trending_score(song):
    """Calculate trending score based on likes, plays, and recency"""
    likes = song.get('likes', 0)
    plays = song.get('plays', 0)
    
    # Parse created date
    created_at = song.get('createdAt', datetime.now(timezone.utc).isoformat())
    if isinstance(created_at, str):
        created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
    
    # Calculate age in hours
    age_hours = (datetime.now(timezone.utc) - created_at).total_seconds() / 3600
    
    # Recency factor (newer songs get boost)
    recency_factor = max(0, 1 - (age_hours / 168))  # 1 week decay
    
    # Trending score formula
    score = (likes * 2 + plays * 0.5) * (1 + recency_factor)
    
    return score

@router.get("/trending", response_model=List[Song])
async def get_trending_songs(limit: int = 20, genre: str = None, time_range: str = "week"):
    """
    Get trending songs with improved algorithm
    - Factors: likes, plays, recency
    - Filters: genre, time_range (day, week, month, all)
    """
    # Build query
    query = {"status": "completed"}
    
    # Genre filter
    if genre:
        query["tags"] = {"$in": [genre]}
    
    # Time range filter
    if time_range != "all":
        time_deltas = {
            "day": timedelta(days=1),
            "week": timedelta(weeks=1),
            "month": timedelta(days=30)
        }
        cutoff_date = datetime.now(timezone.utc) - time_deltas.get(time_range, timedelta(weeks=1))
        query["createdAt"] = {"$gte": cutoff_date.isoformat()}
    
    # Fetch songs
    songs = await songs_collection.find(query, {"_id": 0}).to_list(1000)
    
    # Calculate trending scores and sort
    for song in songs:
        song['trending_score'] = calculate_trending_score(song)
    
    songs.sort(key=lambda x: x.get('trending_score', 0), reverse=True)
    
    return songs[:limit]

@router.get("/recent", response_model=List[Song])
async def get_recent_songs(limit: int = 20):
    """
    Get recent public songs
    """
    songs = await songs_collection.find(
        {"status": "completed"}, {"_id": 0}
    ).sort("createdAt", -1).limit(limit).to_list(limit)
    
    return songs

@router.get("/hot", response_model=List[Song])
async def get_hot_songs(limit: int = 20):
    """
    Get hot songs (recent with high engagement in last 24h)
    """
    cutoff_date = datetime.now(timezone.utc) - timedelta(days=1)
    
    songs = await songs_collection.find(
        {
            "status": "completed",
            "createdAt": {"$gte": cutoff_date.isoformat()}
        },
        {"_id": 0}
    ).sort([("likes", -1), ("plays", -1)]).limit(limit).to_list(limit)
    
    return songs

@router.get("/genres")
async def get_available_genres():
    """Get list of available genres from songs"""
    genres = await songs_collection.distinct("tags")
    return {"genres": [g for g in genres if g]}

