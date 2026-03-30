from fastapi import APIRouter, HTTPException, BackgroundTasks
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List
import os
import logging
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

from models import Song, SongCreate, SongResponse, SongStatusResponse
from suno_client import SunoAPIClient

# Load environment variables
ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/songs", tags=["songs"])

# Database connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
songs_collection = db.songs

# Suno API client
suno_client = SunoAPIClient()

async def poll_task_completion(song_id: str, task_id: str):
    """
    Background task to poll Suno API for task completion
    """
    import asyncio
    max_attempts = 60  # 5 minutes max
    attempt = 0
    
    while attempt < max_attempts:
        await asyncio.sleep(5)  # Poll every 5 seconds
        
        result = suno_client.get_task_status(task_id)
        
        if result["success"]:
            data = result["data"]
            status = data["status"]
            
            if status == "completed":
                # Update song in database
                await songs_collection.update_one(
                    {"id": song_id},
                    {
                        "$set": {
                            "status": "completed",
                            "audioUrl": data["audioUrl"],
                            "imageUrl": data["imageUrl"],
                            "title": data["title"] or f"Untitled Song",
                            "duration": data["duration"] or 180,
                            "updatedAt": datetime.utcnow()
                        }
                    }
                )
                logger.info(f"Song {song_id} completed successfully")
                break
            elif status == "failed":
                await songs_collection.update_one(
                    {"id": song_id},
                    {"$set": {"status": "failed", "updatedAt": datetime.utcnow()}}
                )
                logger.error(f"Song {song_id} generation failed")
                break
        
        attempt += 1

@router.post("/generate", response_model=SongResponse)
async def generate_song(song_data: SongCreate, background_tasks: BackgroundTasks):
    """
    Generate a new song using Suno API with v5.5 features
    """
    try:
        # Determine prompt based on mode
        if song_data.mode == "simple":
            prompt = song_data.prompt
            lyrics = None
        else:
            prompt = song_data.prompt or "Custom song"
            lyrics = song_data.lyrics if not song_data.instrumental else None
        
        # Call Suno API with v5.5 parameters
        result = suno_client.generate_song(
            prompt=prompt,
            lyrics=lyrics,
            style=song_data.style,
            exclude_styles=song_data.excludeStyles or "",
            instrumental=song_data.instrumental,
            title=song_data.title,
            model_version=song_data.modelVersion or "v5.5",
            style_influence=song_data.styleInfluence or 50,
            weirdness=song_data.weirdness or 60,
            audio_influence=song_data.audioInfluence or 25,
            vocal_gender=song_data.vocalGender or "auto",
            generate_count=song_data.generateCount or 2
        )
        
        if not result["success"]:
            error_msg = result.get('error', 'Unknown error')
            logger.error(f"Suno API error: {error_msg}")
            raise HTTPException(
                status_code=500, 
                detail=f"Failed to generate song: {error_msg}"
            )
        
        # Create song record in database
        song = Song(
            title=song_data.title or "Generating...",
            style=song_data.style,
            lyrics=song_data.lyrics,
            prompt=song_data.prompt,
            persona=song_data.persona,
            instrumental=song_data.instrumental,
            taskId=result["taskId"],
            status="processing",
            imageUrl="https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop"
        )
        
        await songs_collection.insert_one(song.dict())
        
        # Start background polling task
        background_tasks.add_task(poll_task_completion, song.id, result["taskId"])
        
        count = result.get("count", 1)
        return SongResponse(
            id=song.id,
            taskId=result["taskId"],
            status="processing",
            message=f"Generating {count} song(s) with v5.5. This may take 30-90 seconds."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating song: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status/{song_id}", response_model=SongStatusResponse)
async def get_song_status(song_id: str):
    """
    Get the status of a song generation task
    """
    song = await songs_collection.find_one({"id": song_id})
    
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    return SongStatusResponse(
        id=song["id"],
        status=song["status"],
        audioUrl=song.get("audioUrl"),
        imageUrl=song.get("imageUrl"),
        title=song.get("title"),
        duration=song.get("duration")
    )

@router.get("", response_model=List[Song])
async def get_user_songs(limit: int = 50):
    """
    Get all songs for the current user
    """
    songs = await songs_collection.find(
        {"userId": "guest", "status": "completed"}
    ).sort("createdAt", -1).limit(limit).to_list(limit)
    
    return [Song(**song) for song in songs]

@router.get("/{song_id}", response_model=Song)
async def get_song(song_id: str):
    """
    Get a single song by ID
    """
    song = await songs_collection.find_one({"id": song_id})
    
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    return Song(**song)

@router.post("/{song_id}/like")
async def like_song(song_id: str):
    """
    Like/unlike a song
    """
    song = await songs_collection.find_one({"id": song_id})
    
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    # Toggle like (simplified - in real app, track per user)
    current_likes = song.get("likes", 0)
    new_likes = current_likes + 1
    
    await songs_collection.update_one(
        {"id": song_id},
        {"$set": {"likes": new_likes, "updatedAt": datetime.utcnow()}}
    )
    
    return {"success": True, "likes": new_likes}

@router.delete("/{song_id}")
async def delete_song(song_id: str):
    """
    Delete a song
    """
    result = await songs_collection.delete_one({"id": song_id, "userId": "guest"})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Song not found")
    
    return {"success": True, "message": "Song deleted successfully"}

@router.post("/{song_id}/play")
async def increment_plays(song_id: str):
    """
    Increment play count
    """
    await songs_collection.update_one(
        {"id": song_id},
        {"$inc": {"plays": 1}}
    )
    
    return {"success": True}
