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
  getTrending: async (limit = 20) => {
    const response = await api.get(`/explore/trending?limit=${limit}`);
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

export default api;
