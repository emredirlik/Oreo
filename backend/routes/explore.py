from fastapi import APIRouter
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List
import os
from dotenv import load_dotenv
from pathlib import Path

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

@router.get("/trending", response_model=List[Song])
async def get_trending_songs(limit: int = 20):
    """
    Get trending songs (sorted by plays and likes)
    """
    songs = await songs_collection.find(
        {"public": True, "status": "completed"}
    ).sort([("plays", -1), ("likes", -1)]).limit(limit).to_list(limit)
    
    return [Song(**song) for song in songs]

@router.get("/recent", response_model=List[Song])
async def get_recent_songs(limit: int = 20):
    """
    Get recent public songs
    """
    songs = await songs_collection.find(
        {"public": True, "status": "completed"}
    ).sort("createdAt", -1).limit(limit).to_list(limit)
    
    return [Song(**song) for song in songs]

@router.get("/hot", response_model=List[Song])
async def get_hot_songs(limit: int = 20):
    """
    Get hot songs (recent with high engagement)
    """
    songs = await songs_collection.find(
        {"public": True, "status": "completed"}
    ).sort([("createdAt", -1), ("likes", -1)]).limit(limit).to_list(limit)
    
    return [Song(**song) for song in songs]
