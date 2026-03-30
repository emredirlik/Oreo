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
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
    
    def generate_song(self, prompt: str, lyrics: Optional[str] = None, 
                     style: str = "", instrumental: bool = False,
                     title: Optional[str] = None) -> Dict:
        """
        Generate a song using Suno API
        """
        try:
            endpoint = f"{self.base_url}/api/v1/generate"
            
            # Build payload based on mode
            if lyrics:
                # Custom mode with lyrics
                payload = {
                    "customMode": True,
                    "prompt": lyrics,  # lyrics as prompt in custom mode
                    "style": style,
                    "title": title or "Custom Song",
                    "instrumental": instrumental,
                    "model": "V4_5ALL",
                    "callBackUrl": "https://httpbin.org/post"  # Dummy callback URL
                }
            else:
                # Simple mode with description
                payload = {
                    "customMode": False,
                    "prompt": prompt,
                    "instrumental": instrumental,
                    "model": "V4_5ALL",
                    "callBackUrl": "https://httpbin.org/post"  # Dummy callback URL
                }
            
            logger.info(f"Sending request to Suno API: {payload}")
            response = requests.post(endpoint, json=payload, headers=self.headers, timeout=30)
            response.raise_for_status()
            
            result = response.json()
            logger.info(f"Suno API response: {result}")
            
            # Extract task ID from response
            # Response format may vary, adjust based on actual API response
            if "data" in result:
                if isinstance(result["data"], list) and len(result["data"]) > 0:
                    task_id = result["data"][0].get("id") or result["data"][0].get("task_id")
                elif isinstance(result["data"], dict):
                    task_id = result["data"].get("id") or result["data"].get("task_id") or result["data"].get("taskId")
                else:
                    task_id = result.get("id") or result.get("task_id")
            else:
                task_id = result.get("id") or result.get("task_id") or result.get("taskId")
            
            return {
                "success": True,
                "taskId": task_id,
                "data": result
            }
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error calling Suno API: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def get_task_status(self, task_id: str) -> Dict:
        """
        Get the status of a song generation task
        """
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
        elif status in ["processing", "pending", "in_progress"]:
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
