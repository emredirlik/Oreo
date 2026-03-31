from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

router = APIRouter(prefix="/api")

class MarketingRequest(BaseModel):
    songTitle: str
    style: str
    lyrics: str = ""
    targetAudience: str = "general"

class MarketingResponse(BaseModel):
    strategies: list[str]
    socialMediaTips: list[str]
    hashtagSuggestions: list[str]
    platformRecommendations: dict

@router.post("/marketing/suggest", response_model=MarketingResponse)
async def generate_marketing_strategy(request: MarketingRequest):
    """Generate AI-powered marketing strategies for a song"""
    
    try:
        # Get API key
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="LLM API key not configured")
        
        # Create chat instance
        chat = LlmChat(
            api_key=api_key,
            session_id=f"marketing_{request.songTitle}",
            system_message="You are an expert music marketing strategist. Provide concise, actionable marketing strategies in JSON format."
        ).with_model("openai", "gpt-5.1")
        
        # Build prompt
        prompt = f"""
Generate a viral marketing strategy for this song:

Title: {request.songTitle}
Style: {request.style}
Lyrics Preview: {request.lyrics[:200] if request.lyrics else 'Instrumental'}
Target Audience: {request.targetAudience}

Provide response in this JSON format:
{{
  "strategies": ["strategy1", "strategy2", "strategy3"],
  "socialMediaTips": ["tip1", "tip2", "tip3"],
  "hashtagSuggestions": ["#tag1", "#tag2", "#tag3"],
  "platformRecommendations": {{
    "TikTok": "recommendation",
    "Instagram": "recommendation",
    "YouTube": "recommendation"
  }}
}}

Keep each item to 1-2 sentences max. Focus on viral potential.
"""
        
        # Send message
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse response (assuming JSON)
        import json
        try:
            # Extract JSON from response
            response_text = response.strip()
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            marketing_data = json.loads(response_text)
            
            return MarketingResponse(
                strategies=marketing_data.get("strategies", []),
                socialMediaTips=marketing_data.get("socialMediaTips", []),
                hashtagSuggestions=marketing_data.get("hashtagSuggestions", []),
                platformRecommendations=marketing_data.get("platformRecommendations", {})
            )
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return MarketingResponse(
                strategies=["Share on social media", "Create engaging content", "Collaborate with influencers"],
                socialMediaTips=["Post at peak times", "Use trending sounds", "Engage with comments"],
                hashtagSuggestions=["#newmusic", "#musiclovers", "#viral"],
                platformRecommendations={
                    "TikTok": "Create short clips with catchy hooks",
                    "Instagram": "Share behind-the-scenes content",
                    "YouTube": "Upload full track with visualizer"
                }
            )
    
    except Exception as e:
        print(f"Marketing generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate marketing strategy: {str(e)}")
