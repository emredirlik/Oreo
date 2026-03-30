import React, { useState, useEffect } from 'react';
import { Play, Heart, Share2, TrendingUp, Clock, Flame, Loader2 } from 'lucide-react';
import { exploreAPI, songsAPI } from '../services/api';

const Explore = ({ setCurrentSong }) => {
  const [activeTab, setActiveTab] = useState('trending');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  const tabs = [
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'hot', label: 'Hot Right Now', icon: Flame },
    { id: 'recent', label: 'Recent', icon: Clock }
  ];

  useEffect(() => {
    loadSongs();
  }, [activeTab]);

  const loadSongs = async () => {
    try {
      setLoading(true);
      let data;
      
      // Try to fetch from API, fallback to mock data
      try {
        if (activeTab === 'trending') {
          data = await exploreAPI.getTrending();
        } else if (activeTab === 'hot') {
          data = await exploreAPI.getHot();
        } else {
          data = await exploreAPI.getRecent();
        }
      } catch (error) {
        console.log('API not available, using mock data');
        // Mock data for demonstration
        data = Array.from({ length: 12 }, (_, i) => ({
          id: `mock-${activeTab}-${i}`,
          title: `${activeTab === 'trending' ? 'Trending' : activeTab === 'hot' ? 'Hot' : 'Recent'} Song ${i + 1}`,
          style: ['Pop', 'Electronic', 'Rock', 'Hip-Hop', 'Jazz', 'Classical'][Math.floor(Math.random() * 6)],
          imageUrl: `https://images.unsplash.com/photo-${1511379938547 + i}?w=400&h=400&fit=crop`,
          audioUrl: 'https://cdn1.suno.ai/mock_audio.mp3',
          plays: Math.floor(Math.random() * 100000),
          likes: Math.floor(Math.random() * 10000),
          userId: 'guest',
          createdAt: new Date().toISOString(),
        }));
      }
      
      setSongs(data);
    } catch (error) {
      console.error('Error loading songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = async (song) => {
    setCurrentSong(song);
    try {
      await songsAPI.play(song.id);
    } catch (error) {
      console.error('Error tracking play:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Explore</h1>
          <p className="text-slate-400">Discover amazing songs from the community</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-pink-500 to-orange-500 text-white'
                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Songs Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-pink-500 animate-spin" />
          </div>
        ) : songs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">No songs found</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-6">
            {songs.map((song) => (
              <div
                key={song.id}
                className="group bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-pink-500/50 transition-all duration-300"
              >
                <div className="relative">
                  <img
                    src={song.imageUrl}
                    alt={song.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <button
                    onClick={() => handlePlaySong(song)}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <Play className="w-6 h-6 text-white ml-1" fill="white" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-1 truncate">{song.title}</h3>
                  <p className="text-sm text-slate-400 mb-2">by {song.artist || song.userId}</p>
                  <p className="text-xs text-slate-500 mb-3 truncate">{song.style}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{(song.plays / 1000).toFixed(1)}K plays</span>
                      <span>{song.likes} likes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-slate-400 hover:text-pink-500 transition-colors">
                        <Heart className="w-4 h-4" />
                      </button>
                      <button className="text-slate-400 hover:text-white transition-colors">
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
