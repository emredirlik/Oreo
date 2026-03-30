import requests
import os
import logging
from typing import Dict, Optional
import time

logger = logging.getLogger(__name__)

class SunoAPIClient:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.getenv('SUNO_API_KEY')
        self.base_url = "https://api.sunoapi.org"
        self.mock_mode = os.getenv('MOCK_MODE', 'false').lower() == 'true'
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
    
    def generate_song(self, 
                     prompt: str = None,
                     lyrics: Optional[str] = None, 
                     style: str = "",
                     exclude_styles: str = "",
                     instrumental: bool = False,
                     title: Optional[str] = None,
                     model_version: str = "v5.5",
                     style_influence: int = 50,
                     weirdness: int = 60,
                     audio_influence: int = 25,
                     vocal_gender: str = "auto",
                     generate_count: int = 2) -> Dict:
        """
        Generate a song using Suno API with v5.5 features
        """
        # Mock mode for testing UI without API credits
        if self.mock_mode:
            logger.info("🎭 MOCK MODE: Returning mock song data")
            mock_task_id = f"mock_{int(time.time() * 1000)}"
            return {
                "success": True,
                "taskId": mock_task_id,
                "data": {
                    "id": mock_task_id,
                    "status": "processing"
                },
                "count": generate_count,
                "mock": True
            }
        
        try:
            endpoint = f"{self.base_url}/api/v1/generate"
            
            # Map model version to API format
            model_map = {
                "v2": "V2",
                "v3": "V3",
                "v3.5": "V3_5",
                "v4": "V4",
                "v5": "V5",
                "v5.5": "V5_5"
            }
            api_model = model_map.get(model_version.lower(), "V5_5")
            
            # Build payload
            if lyrics:
                # Custom mode with lyrics
                payload = {
                    "customMode": True,
                    "prompt": lyrics,
                    "style": style,
                    "title": title or "Custom Song",
                    "instrumental": instrumental,
                    "model": api_model,
                    "callBackUrl": "https://httpbin.org/post"
                }
            else:
                # Simple mode
                payload = {
                    "customMode": False,
                    "prompt": prompt,
                    "style": style,
                    "instrumental": instrumental,
                    "model": api_model,
                    "callBackUrl": "https://httpbin.org/post"
                }
            
            # Add v5.5 advanced parameters if supported by API
            # Note: These may not all be supported by the unofficial API
            # but we'll include them for future compatibility
            advanced_params = {
                "styleInfluence": style_influence / 100.0,  # Convert to 0-1 range
                "weirdness": weirdness / 100.0,
                "audioInfluence": audio_influence / 100.0,
                "vocalGender": vocal_gender,
                "count": generate_count
            }
            
            # Only add if values are non-default
            if style_influence != 50:
                payload["styleInfluence"] = advanced_params["styleInfluence"]
            if weirdness != 60:
                payload["weirdness"] = advanced_params["weirdness"]
            if audio_influence != 25:
                payload["audioInfluence"] = advanced_params["audioInfluence"]
            if vocal_gender != "auto":
                payload["vocalGender"] = vocal_gender
            if generate_count > 1:
                payload["count"] = generate_count
            
            # Exclude styles (negative prompting)
            if exclude_styles:
                payload["negativePrompt"] = exclude_styles
            
            logger.info(f"Sending v5.5 request to Suno API: {payload}")
            response = requests.post(endpoint, json=payload, headers=self.headers, timeout=30)
            response.raise_for_status()
            
            result = response.json()
            logger.info(f"Suno API response: {result}")
            
            # Check for API errors
            if "code" in result and result["code"] != 200:
                error_msg = result.get("msg", "Unknown error")
                logger.error(f"Suno API error code {result['code']}: {error_msg}")
                return {
                    "success": False,
                    "error": f"Suno API Error: {error_msg}"
                }
            
            # Extract task ID from response
            if "data" in result:
                if isinstance(result["data"], list) and len(result["data"]) > 0:
                    task_id = result["data"][0].get("id") or result["data"][0].get("task_id")
                elif isinstance(result["data"], dict):
                    task_id = result["data"].get("id") or result["data"].get("task_id") or result["data"].get("taskId")
                else:
                    task_id = result.get("id") or result.get("task_id")
            else:
                task_id = result.get("id") or result.get("task_id") or result.get("taskId")
            
            # If multiple songs requested, we might get multiple task IDs
            # For now, return the first one
            if isinstance(task_id, list):
                task_id = task_id[0]
            
            return {
                "success": True,
                "taskId": task_id,
                "data": result,
                "count": generate_count
            }
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error calling Suno API: {str(e)}")
            if hasattr(e, 'response') and e.response is not None:
                try:
                    error_data = e.response.json()
                    logger.error(f"Response body: {error_data}")
                    # Handle specific error codes
                    if error_data.get('code') == 429:
                        return {
                            "success": False,
                            "error": f"Suno API: {error_data.get('msg', 'Insufficient credits')}"
                        }
                except:
                    logger.error(f"Response text: {e.response.text}")
            return {
                "success": False,
                "error": str(e)
            }
        except Exception as e:
            logger.error(f"Unexpected error in generate_song: {str(e)}")
            return {
                "success": False,
                "error": f"Unexpected error: {str(e)}"
            }
    
    def get_task_status(self, task_id: str) -> Dict:
        """
        Get the status of a song generation task
        """
        # Mock mode returns completed songs instantly
        if self.mock_mode or task_id.startswith("mock_"):
            logger.info(f"🎭 MOCK MODE: Returning mock completed song for {task_id}")
            return {
                "success": True,
                "data": {
                    "status": "completed",
                    "audioUrl": "https://cdn1.suno.ai/mock_audio.mp3",
                    "imageUrl": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop",
                    "title": "Mock Generated Song",
                    "duration": 180
                },
                "mock": True
            }
        
        try:
            # Try different endpoint formats
            endpoints = [
                f"{self.base_url}/api/v1/task/{task_id}",
                f"{self.base_url}/api/v1/status/{task_id}",
                f"{self.base_url}/api/v1/get/{task_id}"
            ]
            
            for endpoint in endpoints:
                try:
                    logger.info(f"Checking task status at: {endpoint}")
                    response = requests.get(endpoint, headers=self.headers, timeout=15)
                    
                    if response.status_code == 200:
                        result = response.json()
                        logger.info(f"Task status response: {result}")
                        
                        # Parse response based on structure
                        status_data = self._parse_status_response(result)
                        return {
                            "success": True,
                            "data": status_data
                        }
                except:
                    continue
            
            return {
                "success": False,
                "error": "Could not fetch task status from any endpoint"
            }
            
        except Exception as e:
            logger.error(f"Error getting task status: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def _parse_status_response(self, response: Dict) -> Dict:
        """
        Parse different response formats from Suno API
        """
        # Try to extract relevant data from various response structures
        data = response.get("data", response)
        
        if isinstance(data, list) and len(data) > 0:
            data = data[0]
        
        # Map common field names
        status = data.get("status", "unknown").lower()
        
        # Normalize status values
        if status in ["success", "completed", "complete"]:
            status = "completed"
        elif status in ["processing", "pending", "in_progress", "queued"]:
            status = "processing"
        elif status in ["failed", "error"]:
            status = "failed"
        
        return {
            "status": status,
            "audioUrl": data.get("audio_url") or data.get("audioUrl") or data.get("song_path"),
            "imageUrl": data.get("image_url") or data.get("imageUrl") or data.get("image_large_url"),
            "title": data.get("title"),
            "duration": data.get("duration"),
            "metadata": data.get("metadata", {})
        }
