# Suno AI Clone - API Contracts & Integration Plan

## 1. Backend API Endpoints

### Song Generation
- `POST /api/songs/generate`
  - Body: `{ prompt, lyrics, style, isInstrumental, persona, mode }`
  - Response: `{ taskId, status }`
  - Integrates with Suno API to generate songs

- `GET /api/songs/status/{taskId}`
  - Query song generation status
  - Response: `{ status, audioUrl, imageUrl, title, duration }`

### Song Management
- `GET /api/songs`
  - Get user's songs library
  - Response: `[{ id, title, style, lyrics, audioUrl, imageUrl, ... }]`

- `GET /api/songs/{id}`
  - Get single song details
  - Response: `{ song object }`

- `POST /api/songs/{id}/like`
  - Like/unlike a song
  - Response: `{ liked, totalLikes }`

- `DELETE /api/songs/{id}`
  - Delete a song
  - Response: `{ success }`

### Explore/Community
- `GET /api/explore/trending`
  - Get trending community songs
  - Response: `[{ song objects }]`

- `GET /api/explore/recent`
  - Get recent community songs
  - Response: `[{ song objects }]`

## 2. Database Models

### Song Model
```python
{
    id: ObjectId,
    title: str,
    style: str,
    lyrics: str (optional),
    prompt: str,
    duration: int,
    imageUrl: str,
    audioUrl: str,
    persona: str (optional),
    instrumental: bool,
    taskId: str,
    status: str (pending/processing/completed/failed),
    userId: str,
    plays: int,
    likes: int,
    public: bool,
    createdAt: datetime,
    updatedAt: datetime
}
```

## 3. Mock Data Replacement

### In Frontend
- `mockData.js` - Currently provides 6 mock songs
- Will be replaced with API calls to `/api/songs`
- `mockPersonas` and `mockStyles` can remain as static data

### API Integration Points
- Home page: `GET /api/songs` for recent + `GET /api/explore/trending`
- Create page: `POST /api/songs/generate` + poll `GET /api/songs/status/{taskId}`
- Library page: `GET /api/songs`
- Explore page: `GET /api/explore/trending` and `/api/explore/recent`
- Music player: Direct audio URL from song object

## 4. Suno API Integration Details

### Using sunoapi.net (Third-party API)
- Base URL: `https://api.sunoapi.org`
- Auth: Bearer token (API Key provided by user)
- Endpoints:
  - `POST /api/v1/generate` - Generate song
  - `GET /api/v1/task/{taskId}` - Check status

### Request Flow
1. User submits song creation form
2. Backend calls Suno API `/generate` with prompt/lyrics/style
3. Receive taskId, store in database with status=processing
4. Poll Suno API for completion
5. Update database with audioUrl when completed
6. Frontend polls our API for status updates

## 5. Environment Variables
- `SUNO_API_KEY` - Suno API key
- `MONGO_URL` - MongoDB connection (already configured)
- `DB_NAME` - Database name (already configured)

## 6. Frontend Integration Changes

### API Service (`/frontend/src/services/api.js`)
Create axios client with base URL from env

### Replace Mock Data Calls
- Home.jsx: Replace `mockSongs` with API call
- Library.jsx: Replace `mockSongs` with API call  
- Explore.jsx: Replace `mockExploreSongs` with API call
- Create.jsx: Call generate API instead of mock toast

### Loading States
Add loading spinners during API calls
Handle error states with user-friendly messages

## 7. Implementation Order
1. ✅ Frontend mock version (DONE)
2. Backend Song model
3. Suno API client wrapper
4. Song generation endpoints
5. Song management endpoints
6. Frontend API service
7. Replace mock data with real API calls
8. Testing & refinement
