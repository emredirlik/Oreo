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

export default api;
