from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
import os
import shutil
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4
import subprocess
import json

router = APIRouter(prefix="/api/video")

# Video upload directory
UPLOAD_DIR = Path("/app/uploads/videos")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

class VideoAnalysis(BaseModel):
    id: str
    filename: str
    duration: float
    size: int
    format: str
    resolution: Optional[str] = None
    fps: Optional[float] = None
    suggestedMood: dict
    suggestedPrompt: str
    uploadedAt: str

@router.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    """
    Upload video file and analyze it
    Returns video metadata and suggested music parameters
    """
    try:
        # Validate file type
        allowed_extensions = {'.mp4', '.mov', '.avi', '.webm', '.mkv'}
        file_ext = Path(file.filename).suffix.lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Generate unique filename
        video_id = str(uuid4())
        safe_filename = f"{video_id}{file_ext}"
        file_path = UPLOAD_DIR / safe_filename
        
        # Save file
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Analyze video using ffprobe (if available)
        analysis = await analyze_video(file_path, safe_filename)
        
        return analysis
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

async def analyze_video(file_path: Path, filename: str):
    """Analyze video file and extract metadata"""
    
    video_id = file_path.stem
    file_size = file_path.stat().st_size
    
    # Try to get video metadata using ffprobe
    duration = 180.0  # Default 3 minutes
    fps = 30.0
    resolution = "1920x1080"
    
    try:
        # Run ffprobe to get video info
        cmd = [
            'ffprobe',
            '-v', 'quiet',
            '-print_format', 'json',
            '-show_format',
            '-show_streams',
            str(file_path)
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        
        if result.returncode == 0:
            data = json.loads(result.stdout)
            
            # Extract duration
            if 'format' in data and 'duration' in data['format']:
                duration = float(data['format']['duration'])
            
            # Extract video stream info
            for stream in data.get('streams', []):
                if stream.get('codec_type') == 'video':
                    fps = eval(stream.get('r_frame_rate', '30/1'))
                    width = stream.get('width', 1920)
                    height = stream.get('height', 1080)
                    resolution = f"{width}x{height}"
                    break
                    
    except Exception as e:
        print(f"ffprobe analysis failed: {e}")
        # Use defaults
    
    # Analyze video characteristics and suggest mood
    suggested_mood = analyze_video_mood(duration, file_size)
    
    # Generate suggested prompt
    suggested_prompt = generate_video_prompt(duration, suggested_mood)
    
    analysis = VideoAnalysis(
        id=video_id,
        filename=filename,
        duration=duration,
        size=file_size,
        format=file_path.suffix[1:],
        resolution=resolution,
        fps=fps,
        suggestedMood=suggested_mood,
        suggestedPrompt=suggested_prompt,
        uploadedAt=datetime.now(timezone.utc).isoformat()
    )
    
    return analysis

def analyze_video_mood(duration: float, file_size: int):
    """
    Analyze video and suggest mood parameters
    Simple heuristics for now, can be enhanced with AI vision
    """
    
    # Duration-based suggestions
    if duration < 30:
        energy = 80  # Short videos = high energy
        tempo = "fast"
    elif duration < 120:
        energy = 60
        tempo = "moderate"
    else:
        energy = 40  # Long videos = calm
        tempo = "slow"
    
    # File size heuristics (larger = higher quality = more cinematic)
    if file_size > 50 * 1024 * 1024:  # > 50MB
        brightness = 70
        mood_type = "cinematic"
    else:
        brightness = 50
        mood_type = "dynamic"
    
    return {
        "happiness": 50,
        "energy": energy,
        "brightness": brightness,
        "tempo": tempo,
        "type": mood_type
    }

def generate_video_prompt(duration: float, mood: dict):
    """Generate music prompt based on video analysis"""
    
    tempo = mood.get("tempo", "moderate")
    mood_type = mood.get("type", "dynamic")
    energy = mood.get("energy", 50)
    
    energy_desc = "high energy" if energy > 60 else "calm" if energy < 40 else "balanced"
    
    prompt = f"Create a {tempo}-paced, {energy_desc} {mood_type} soundtrack "
    prompt += f"for a {int(duration)}-second video. "
    
    if tempo == "fast":
        prompt += "Upbeat and exciting, perfect for action sequences."
    elif tempo == "slow":
        prompt += "Atmospheric and emotional, perfect for storytelling."
    else:
        prompt += "Dynamic and versatile, suitable for various content."
    
    return prompt

@router.get("/analysis/{video_id}")
async def get_video_analysis(video_id: str):
    """Get video analysis by ID"""
    
    # Find video file
    video_files = list(UPLOAD_DIR.glob(f"{video_id}.*"))
    
    if not video_files:
        raise HTTPException(status_code=404, detail="Video not found")
    
    file_path = video_files[0]
    analysis = await analyze_video(file_path, file_path.name)
    
    return analysis

@router.delete("/videos/{video_id}")
async def delete_video(video_id: str):
    """Delete uploaded video"""
    
    video_files = list(UPLOAD_DIR.glob(f"{video_id}.*"))
    
    if not video_files:
        raise HTTPException(status_code=404, detail="Video not found")
    
    for file_path in video_files:
        file_path.unlink()
    
    return {"message": "Video deleted successfully"}
