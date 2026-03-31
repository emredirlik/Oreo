from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import os
import random
import string
from uuid import uuid4

router = APIRouter(prefix="/api/distribution")

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL')
DB_NAME = os.environ.get('DB_NAME', 'suno_clone')
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Pydantic Models
class DistributionPlatform(BaseModel):
    name: str  # "Spotify", "Apple Music", "YouTube Music", etc.
    enabled: bool = True
    isrc: Optional[str] = None

class ReleaseMetadata(BaseModel):
    songId: str
    title: str
    artist: str
    albumTitle: Optional[str] = None
    genre: str
    releaseDate: str  # ISO format
    language: str = "en"
    explicit: bool = False
    copyright: str
    platforms: List[str]  # ["Spotify", "Apple Music", "YouTube Music", etc.]

class DistributionRelease(BaseModel):
    id: str
    songId: str
    title: str
    artist: str
    platforms: List[str]
    status: str  # "pending", "processing", "live", "failed"
    isrc: str
    upc: str
    createdAt: str
    updatedAt: str
    metadata: dict
    analytics: dict = {}

class WebhookPayload(BaseModel):
    releaseId: str
    platform: str
    status: str  # "uploaded", "processing", "live", "failed"
    message: Optional[str] = None
    streamUrl: Optional[str] = None

def generate_isrc():
    """Generate International Standard Recording Code"""
    # Format: CC-XXX-YY-NNNNN
    country = "US"
    registrant = "".join(random.choices(string.ascii_uppercase + string.digits, k=3))
    year = datetime.now().year % 100
    designation = "".join(random.choices(string.digits, k=5))
    return f"{country}-{registrant}-{year:02d}-{designation}"

def generate_upc():
    """Generate Universal Product Code (12 digits)"""
    return "".join(random.choices(string.digits, k=12))

@router.post("/releases", response_model=DistributionRelease)
async def create_distribution_release(metadata: ReleaseMetadata):
    """
    Create a new distribution release
    Generates ISRC/UPC codes and prepares distribution package
    """
    try:
        # Check if song exists
        song = await db.songs.find_one({"id": metadata.songId}, {"_id": 0})
        if not song:
            raise HTTPException(status_code=404, detail="Song not found")
        
        # Generate unique codes
        isrc = generate_isrc()
        upc = generate_upc()
        
        release_id = str(uuid4())
        
        # Create distribution release
        release_data = {
            "id": release_id,
            "songId": metadata.songId,
            "title": metadata.title,
            "artist": metadata.artist,
            "platforms": metadata.platforms,
            "status": "pending",
            "isrc": isrc,
            "upc": upc,
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "updatedAt": datetime.now(timezone.utc).isoformat(),
            "metadata": {
                "albumTitle": metadata.albumTitle,
                "genre": metadata.genre,
                "releaseDate": metadata.releaseDate,
                "language": metadata.language,
                "explicit": metadata.explicit,
                "copyright": metadata.copyright,
                "audioUrl": song.get("audioUrl"),
                "imageUrl": song.get("imageUrl")
            },
            "analytics": {
                "totalStreams": 0,
                "totalRevenue": 0,
                "platformBreakdown": {}
            }
        }
        
        await db.distribution_releases.insert_one(release_data)
        
        return release_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create release: {str(e)}")

@router.get("/releases/{release_id}", response_model=DistributionRelease)
async def get_release_status(release_id: str):
    """Get distribution release status"""
    release = await db.distribution_releases.find_one({"id": release_id}, {"_id": 0})
    
    if not release:
        raise HTTPException(status_code=404, detail="Release not found")
    
    return release

@router.get("/releases")
async def get_all_releases():
    """Get all distribution releases"""
    releases = await db.distribution_releases.find({}, {"_id": 0}).to_list(1000)
    return releases

@router.post("/webhook")
async def receive_webhook(payload: WebhookPayload):
    """
    Receive status updates from distribution platforms
    This would be called by DistroKid, Spotify, etc.
    """
    try:
        release = await db.distribution_releases.find_one({"id": payload.releaseId}, {"_id": 0})
        
        if not release:
            raise HTTPException(status_code=404, detail="Release not found")
        
        # Update release status
        update_data = {
            "status": payload.status,
            "updatedAt": datetime.now(timezone.utc).isoformat()
        }
        
        # Add stream URL if provided
        if payload.streamUrl:
            if "platformLinks" not in release:
                release["platformLinks"] = {}
            release["platformLinks"][payload.platform] = payload.streamUrl
            update_data["platformLinks"] = release["platformLinks"]
        
        await db.distribution_releases.update_one(
            {"id": payload.releaseId},
            {"$set": update_data}
        )
        
        return {
            "message": "Webhook received successfully",
            "releaseId": payload.releaseId,
            "status": payload.status
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Webhook processing failed: {str(e)}")

@router.put("/releases/{release_id}/analytics")
async def update_analytics(release_id: str, analytics: dict):
    """Update analytics data for a release (from Spotify/Apple Music APIs)"""
    try:
        release = await db.distribution_releases.find_one({"id": release_id}, {"_id": 0})
        
        if not release:
            raise HTTPException(status_code=404, detail="Release not found")
        
        await db.distribution_releases.update_one(
            {"id": release_id},
            {
                "$set": {
                    "analytics": analytics,
                    "updatedAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        return {"message": "Analytics updated successfully"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update analytics: {str(e)}")

@router.get("/platforms")
async def get_available_platforms():
    """Get list of available distribution platforms"""
    platforms = [
        {
            "id": "spotify",
            "name": "Spotify",
            "icon": "spotify",
            "description": "World's largest music streaming platform",
            "processingTime": "1-3 business days"
        },
        {
            "id": "apple_music",
            "name": "Apple Music",
            "icon": "apple",
            "description": "Apple's music streaming service",
            "processingTime": "1-3 business days"
        },
        {
            "id": "youtube_music",
            "name": "YouTube Music",
            "icon": "youtube",
            "description": "YouTube's music streaming platform",
            "processingTime": "1-2 business days"
        },
        {
            "id": "amazon_music",
            "name": "Amazon Music",
            "icon": "amazon",
            "description": "Amazon's music streaming service",
            "processingTime": "2-4 business days"
        },
        {
            "id": "deezer",
            "name": "Deezer",
            "icon": "deezer",
            "description": "Global music streaming platform",
            "processingTime": "2-3 business days"
        },
        {
            "id": "tidal",
            "name": "Tidal",
            "icon": "tidal",
            "description": "High-fidelity music streaming",
            "processingTime": "3-5 business days"
        }
    ]
    
    return {"platforms": platforms}
