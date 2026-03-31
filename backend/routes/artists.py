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
class ArtistCreate(BaseModel):
    name: str
    voiceCharacter: str  # "Smooth Male", "Powerful Female", "Raspy Rock", etc.
    instruments: List[str]  # ["Guitar", "Piano", "Drums"]
    genres: List[str]  # ["Rock", "Pop", "Jazz"]
    bioStyle: str  # Short description of artist style
    emotionalTone: str  # "Melancholic", "Energetic", "Romantic"
    energy: int  # 1-10 scale

class Artist(ArtistCreate):
    id: str
    createdAt: str
    totalSongs: int = 0

# Create Artist
@router.post("/artists", response_model=Artist)
async def create_artist(artist: ArtistCreate):
    """Create a new virtual artist with DNA profile"""
    artist_data = {
        "id": str(uuid4()),
        "name": artist.name,
        "voiceCharacter": artist.voiceCharacter,
        "instruments": artist.instruments,
        "genres": artist.genres,
        "bioStyle": artist.bioStyle,
        "emotionalTone": artist.emotionalTone,
        "energy": artist.energy,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "totalSongs": 0
    }
    
    await db.artists.insert_one(artist_data)
    
    # Return without _id
    artist_response = await db.artists.find_one({"id": artist_data["id"]}, {"_id": 0})
    return artist_response

# Get All Artists
@router.get("/artists", response_model=List[Artist])
async def get_artists():
    """Get all virtual artists"""
    artists = await db.artists.find({}, {"_id": 0}).to_list(1000)
    return artists

# Get Single Artist
@router.get("/artists/{artist_id}", response_model=Artist)
async def get_artist(artist_id: str):
    """Get a specific artist by ID"""
    artist = await db.artists.find_one({"id": artist_id}, {"_id": 0})
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    return artist

# Update Artist
@router.put("/artists/{artist_id}", response_model=Artist)
async def update_artist(artist_id: str, artist: ArtistCreate):
    """Update artist DNA profile"""
    existing = await db.artists.find_one({"id": artist_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Artist not found")
    
    update_data = {
        "name": artist.name,
        "voiceCharacter": artist.voiceCharacter,
        "instruments": artist.instruments,
        "genres": artist.genres,
        "bioStyle": artist.bioStyle,
        "emotionalTone": artist.emotionalTone,
        "energy": artist.energy,
    }
    
    await db.artists.update_one({"id": artist_id}, {"$set": update_data})
    
    updated_artist = await db.artists.find_one({"id": artist_id}, {"_id": 0})
    return updated_artist

# Delete Artist
@router.delete("/artists/{artist_id}")
async def delete_artist(artist_id: str):
    """Delete a virtual artist"""
    result = await db.artists.delete_one({"id": artist_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Artist not found")
    return {"message": "Artist deleted successfully"}

# Get Artist DNA for Prompting (Helper function used by song generation)
async def get_artist_dna_prompt(artist_id: str) -> str:
    """Generate prompt suffix based on artist DNA"""
    artist = await db.artists.find_one({"id": artist_id}, {"_id": 0})
    if not artist:
        return ""
    
    # Build DNA-based prompt
    instruments_str = ", ".join(artist.get("instruments", []))
    genres_str = ", ".join(artist.get("genres", []))
    
    dna_prompt = f"""
Artist Style DNA: {artist.get('name')}
Voice: {artist.get('voiceCharacter')}
Signature Instruments: {instruments_str}
Genres: {genres_str}
Emotional Tone: {artist.get('emotionalTone')}
Energy Level: {artist.get('energy')}/10
Bio: {artist.get('bioStyle')}
"""
    
    return dna_prompt.strip()
