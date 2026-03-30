#!/usr/bin/env python3
"""
Backend API Testing for Suno AI Clone
Tests all backend endpoints as specified in the review request
"""

import requests
import json
import time
import sys
from typing import Dict, Any

# Backend URL from frontend .env
BACKEND_URL = "https://sound-replica-64.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

class SunoAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, details: str, response_data: Any = None):
        """Log test results"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'response_data': response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        if response_data and not success:
            print(f"   Response: {json.dumps(response_data, indent=2)}")
        print()

    def test_health_check(self):
        """Test GET /api/ endpoint"""
        try:
            response = self.session.get(f"{API_BASE}/")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "status" in data:
                    self.log_test(
                        "Health Check", 
                        True, 
                        f"API is healthy - {data['message']}", 
                        data
                    )
                    return True
                else:
                    self.log_test(
                        "Health Check", 
                        False, 
                        "Response missing required fields", 
                        data
                    )
            else:
                self.log_test(
                    "Health Check", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_test("Health Check", False, f"Request failed: {str(e)}")
        
        return False

    def test_generate_song_simple(self):
        """Test POST /api/songs/generate with simple mode"""
        try:
            payload = {
                "mode": "simple",
                "prompt": "An upbeat pop song about summer adventures",
                "style": "Pop, Upbeat, Summer",
                "instrumental": False
            }
            
            response = self.session.post(f"{API_BASE}/songs/generate", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["id", "taskId", "status", "message"]
                
                if all(field in data for field in required_fields):
                    if data["status"] == "processing":
                        self.log_test(
                            "Generate Song (Simple Mode)", 
                            True, 
                            f"Song generation started - ID: {data['id']}, TaskID: {data['taskId']}", 
                            data
                        )
                        return data["id"], data["taskId"]
                    else:
                        self.log_test(
                            "Generate Song (Simple Mode)", 
                            False, 
                            f"Unexpected status: {data['status']}", 
                            data
                        )
                else:
                    missing = [f for f in required_fields if f not in data]
                    self.log_test(
                        "Generate Song (Simple Mode)", 
                        False, 
                        f"Response missing fields: {missing}", 
                        data
                    )
            else:
                error_data = None
                try:
                    error_data = response.json()
                except:
                    error_data = response.text
                
                self.log_test(
                    "Generate Song (Simple Mode)", 
                    False, 
                    f"HTTP {response.status_code}", 
                    error_data
                )
        except Exception as e:
            self.log_test("Generate Song (Simple Mode)", False, f"Request failed: {str(e)}")
        
        return None, None

    def test_song_status(self, song_id: str):
        """Test GET /api/songs/status/{song_id}"""
        if not song_id:
            self.log_test("Song Status Check", False, "No song ID provided")
            return None
            
        try:
            response = self.session.get(f"{API_BASE}/songs/status/{song_id}")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["id", "status"]
                
                if all(field in data for field in required_fields):
                    self.log_test(
                        "Song Status Check", 
                        True, 
                        f"Status: {data['status']} for song {data['id']}", 
                        data
                    )
                    return data
                else:
                    missing = [f for f in required_fields if f not in data]
                    self.log_test(
                        "Song Status Check", 
                        False, 
                        f"Response missing fields: {missing}", 
                        data
                    )
            elif response.status_code == 404:
                self.log_test(
                    "Song Status Check", 
                    False, 
                    "Song not found (404)", 
                    response.text
                )
            else:
                error_data = None
                try:
                    error_data = response.json()
                except:
                    error_data = response.text
                
                self.log_test(
                    "Song Status Check", 
                    False, 
                    f"HTTP {response.status_code}", 
                    error_data
                )
        except Exception as e:
            self.log_test("Song Status Check", False, f"Request failed: {str(e)}")
        
        return None

    def test_get_all_songs(self):
        """Test GET /api/songs to retrieve user's songs library"""
        try:
            response = self.session.get(f"{API_BASE}/songs")
            
            if response.status_code == 200:
                data = response.json()
                
                if isinstance(data, list):
                    self.log_test(
                        "Get All Songs", 
                        True, 
                        f"Retrieved {len(data)} songs from library", 
                        {"count": len(data), "sample": data[:2] if data else []}
                    )
                    return data
                else:
                    self.log_test(
                        "Get All Songs", 
                        False, 
                        "Response is not a list", 
                        data
                    )
            else:
                error_data = None
                try:
                    error_data = response.json()
                except:
                    error_data = response.text
                
                self.log_test(
                    "Get All Songs", 
                    False, 
                    f"HTTP {response.status_code}", 
                    error_data
                )
        except Exception as e:
            self.log_test("Get All Songs", False, f"Request failed: {str(e)}")
        
        return None

    def test_explore_trending(self):
        """Test GET /api/explore/trending"""
        try:
            response = self.session.get(f"{API_BASE}/explore/trending")
            
            if response.status_code == 200:
                data = response.json()
                
                if isinstance(data, list):
                    self.log_test(
                        "Explore Trending", 
                        True, 
                        f"Retrieved {len(data)} trending songs", 
                        {"count": len(data), "sample": data[:2] if data else []}
                    )
                    return data
                else:
                    self.log_test(
                        "Explore Trending", 
                        False, 
                        "Response is not a list", 
                        data
                    )
            else:
                error_data = None
                try:
                    error_data = response.json()
                except:
                    error_data = response.text
                
                self.log_test(
                    "Explore Trending", 
                    False, 
                    f"HTTP {response.status_code}", 
                    error_data
                )
        except Exception as e:
            self.log_test("Explore Trending", False, f"Request failed: {str(e)}")
        
        return None

    def wait_for_song_completion(self, song_id: str, max_wait_seconds: int = 120):
        """Wait for song generation to complete and check final status"""
        if not song_id:
            return
            
        print(f"⏳ Waiting for song {song_id} to complete (max {max_wait_seconds}s)...")
        start_time = time.time()
        
        while time.time() - start_time < max_wait_seconds:
            status_data = self.test_song_status(song_id)
            
            if status_data:
                status = status_data.get("status", "").lower()
                
                if status == "completed":
                    self.log_test(
                        "Song Generation Completion", 
                        True, 
                        f"Song completed successfully with audio URL: {status_data.get('audioUrl', 'N/A')}", 
                        status_data
                    )
                    return True
                elif status == "failed":
                    self.log_test(
                        "Song Generation Completion", 
                        False, 
                        "Song generation failed", 
                        status_data
                    )
                    return False
                elif status == "processing":
                    print(f"   Still processing... ({int(time.time() - start_time)}s elapsed)")
                    time.sleep(10)  # Wait 10 seconds before next check
                else:
                    print(f"   Unknown status: {status}")
                    time.sleep(5)
            else:
                print("   Could not get status, retrying...")
                time.sleep(5)
        
        self.log_test(
            "Song Generation Completion", 
            False, 
            f"Song did not complete within {max_wait_seconds} seconds", 
            {"timeout": True, "elapsed": int(time.time() - start_time)}
        )
        return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Suno AI Clone Backend API Tests")
        print("=" * 60)
        
        # Test 1: Health Check
        health_ok = self.test_health_check()
        
        if not health_ok:
            print("❌ Health check failed - stopping tests")
            return self.generate_summary()
        
        # Test 2: Generate Song (Simple Mode)
        song_id, task_id = self.test_generate_song_simple()
        
        # Test 3: Song Status (immediate check)
        if song_id:
            self.test_song_status(song_id)
        
        # Test 4: Get All Songs
        self.test_get_all_songs()
        
        # Test 5: Explore Trending
        self.test_explore_trending()
        
        # Test 6: Wait for song completion (if we have a song ID)
        if song_id:
            print("\n" + "=" * 60)
            print("🎵 Testing Song Generation Completion")
            print("=" * 60)
            self.wait_for_song_completion(song_id, max_wait_seconds=90)
        
        return self.generate_summary()

    def generate_summary(self):
        """Generate test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total*100):.1f}%" if total > 0 else "No tests run")
        
        print("\nDetailed Results:")
        for result in self.test_results:
            status = "✅" if result['success'] else "❌"
            print(f"{status} {result['test']}: {result['details']}")
        
        # Check for critical failures
        critical_failures = []
        for result in self.test_results:
            if not result['success'] and result['test'] in [
                "Health Check", 
                "Generate Song (Simple Mode)", 
                "Song Status Check"
            ]:
                critical_failures.append(result['test'])
        
        if critical_failures:
            print(f"\n🚨 CRITICAL FAILURES: {', '.join(critical_failures)}")
            return False
        
        return passed == total

if __name__ == "__main__":
    tester = SunoAPITester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed!")
        sys.exit(0)
    else:
        print("\n💥 Some tests failed!")
        sys.exit(1)