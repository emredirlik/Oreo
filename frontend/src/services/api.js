import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Songs API
export const songsAPI = {
  // Generate a new song
  generate: async (songData) => {
    const response = await api.post('/songs/generate', songData);
    return response.data;
  },

  // Get song status
  getStatus: async (songId) => {
    const response = await api.get(`/songs/status/${songId}`);
    return response.data;
  },

  // Get user's songs
  getAll: async () => {
    const response = await api.get('/songs');
    return response.data;
  },

  // Get single song
  getOne: async (songId) => {
    const response = await api.get(`/songs/${songId}`);
    return response.data;
  },

  // Like a song
  like: async (songId) => {
    const response = await api.post(`/songs/${songId}/like`);
    return response.data;
  },

  // Delete a song
  delete: async (songId) => {
    const response = await api.delete(`/songs/${songId}`);
    return response.data;
  },

  // Increment play count
  play: async (songId) => {
    const response = await api.post(`/songs/${songId}/play`);
    return response.data;
  },
};

// Explore API
export const exploreAPI = {
  // Get trending songs
  getTrending: async (limit = 20, genre = null, timeRange = 'week') => {
    let url = `/explore/trending?limit=${limit}&time_range=${timeRange}`;
    if (genre) {
      url += `&genre=${genre}`;
    }
    const response = await api.get(url);
    return response.data;
  },

  // Get recent songs
  getRecent: async (limit = 20) => {
    const response = await api.get(`/explore/recent?limit=${limit}`);
    return response.data;
  },

  // Get hot songs
  getHot: async (limit = 20) => {
    const response = await api.get(`/explore/hot?limit=${limit}`);
    return response.data;
  },
  
  // Get available genres
  getGenres: async () => {
    const response = await api.get('/explore/genres');
    return response.data;
  },
};

// Artists API
export const artistsAPI = {
  // Create a new artist
  create: async (artistData) => {
    const response = await api.post('/artists', artistData);
    return response.data;
  },

  // Get all artists
  getAll: async () => {
    const response = await api.get('/artists');
    return response.data;
  },

  // Get single artist
  getOne: async (artistId) => {
    const response = await api.get(`/artists/${artistId}`);
    return response.data;
  },

  // Update artist
  update: async (artistId, artistData) => {
    const response = await api.put(`/artists/${artistId}`, artistData);
    return response.data;
  },

  // Delete artist
  delete: async (artistId) => {
    const response = await api.delete(`/artists/${artistId}`);
    return response.data;
  },
};

// Marketing API
export const marketingAPI = {
  // Get AI-powered marketing suggestions
  getSuggestions: async (songData) => {
    const response = await api.post('/marketing/suggest', songData);
    return response.data;
  },
};

// Social API
export const socialAPI = {
  // User Profile
  getProfile: async (userId) => {
    const response = await api.get(`/users/profile/${userId}`);
    return response.data;
  },
  updateProfile: async (userId, profileData) => {
    const response = await api.put(`/users/profile/${userId}`, profileData);
    return response.data;
  },
  
  // Likes
  likeSong: async (songId, userId = 'guest_user') => {
    const response = await api.post(`/songs/${songId}/like?user_id=${userId}`);
    return response.data;
  },
  unlikeSong: async (songId, userId = 'guest_user') => {
    const response = await api.delete(`/songs/${songId}/like?user_id=${userId}`);
    return response.data;
  },
  checkIfLiked: async (songId, userId = 'guest_user') => {
    const response = await api.get(`/songs/${songId}/liked?user_id=${userId}`);
    return response.data;
  },
  
  // Favorites
  addToFavorites: async (userId, songId) => {
    const response = await api.post(`/users/${userId}/favorites/${songId}`);
    return response.data;
  },
  removeFromFavorites: async (userId, songId) => {
    const response = await api.delete(`/users/${userId}/favorites/${songId}`);
    return response.data;
  },
  getFavorites: async (userId) => {
    const response = await api.get(`/users/${userId}/favorites`);
    return response.data;
  },
};

// Distribution API
export const distributionAPI = {
  // Create distribution release
  createRelease: async (metadata) => {
    const response = await api.post('/distribution/releases', metadata);
    return response.data;
  },
  
  // Get release status
  getRelease: async (releaseId) => {
    const response = await api.get(`/distribution/releases/${releaseId}`);
    return response.data;
  },
  
  // Get all releases
  getAllReleases: async () => {
    const response = await api.get('/distribution/releases');
    return response.data;
  },
  
  // Get available platforms
  getPlatforms: async () => {
    const response = await api.get('/distribution/platforms');
    return response.data;
  },
  
  // Update analytics
  updateAnalytics: async (releaseId, analytics) => {
    const response = await api.put(`/distribution/releases/${releaseId}/analytics`, analytics);
    return response.data;
  },
};

// Video API
export const videoAPI = {
  // Upload video
  uploadVideo: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/video/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  // Get video analysis
  getAnalysis: async (videoId) => {
    const response = await api.get(`/video/analysis/${videoId}`);
    return response.data;
  },
  
  // Delete video
  deleteVideo: async (videoId) => {
    const response = await api.delete(`/video/videos/${videoId}`);
    return response.data;
  },
};

export default api;
