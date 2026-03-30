from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

class Song(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: Optional[str] = None
    style: str
    lyrics: Optional[str] = None
    prompt: Optional[str] = None
    duration: Optional[int] = None
    imageUrl: Optional[str] = None
    audioUrl: Optional[str] = None
    persona: Optional[str] = None
    instrumental: bool = False
    taskId: Optional[str] = None
    status: str = "pending"  # pending, processing, completed, failed
    userId: str = "guest"
    plays: int = 0
    likes: int = 0
    public: bool = True
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class SongCreate(BaseModel):
    mode: str  # simple or custom
    prompt: Optional[str] = None
    lyrics: Optional[str] = None
    style: str
    excludeStyles: Optional[str] = None
    instrumental: bool = False
    persona: Optional[str] = None
    title: Optional[str] = None
    # v5.5 Advanced Settings
    modelVersion: Optional[str] = "v5.5"
    styleInfluence: Optional[int] = 50
    weirdness: Optional[int] = 60
    audioInfluence: Optional[int] = 25
    vocalGender: Optional[str] = "auto"
    generateCount: Optional[int] = 2
    # Files (will be handled separately)
    vocalCloneFile: Optional[str] = None
    referenceAudio: Optional[str] = None

class SongResponse(BaseModel):
    id: str
    taskId: str
    status: str
    message: str

class SongStatusResponse(BaseModel):
    id: str
    status: str
    audioUrl: Optional[str] = None
    imageUrl: Optional[str] = None
    title: Optional[str] = None
    duration: Optional[int] = None
