import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Clock, Music2, Loader2 } from 'lucide-react';
import { songsAPI, exploreAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Home = ({ setCurrentSong }) => {
  const navigate = useNavigate();
  const [recentSongs, setRecentSongs] = useState([]);
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [recent, trending] = await Promise.all([
        songsAPI.getAll(),
        exploreAPI.getTrending(4)
      ]);
      setRecentSongs(recent.slice(0, 3));
      setTrendingSongs(trending);
    } catch (error) {
      console.error('Error loading data:', error);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-500/10" />
        <div className="relative px-8 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6 animate-fade-in-down">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="text-sm text-slate-300">AI-Powered Music Generation</span>
            </div>
            <h1 className="text-6xl font-bold text-white mb-6 leading-tight animate-fade-in-up">
              Make any song you
              <br />
              <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 bg-clip-text text-transparent animate-gradient">
                can imagine
              </span>
            </h1>
            <p className="text-xl text-slate-400 mb-8 animate-fade-in-up animation-delay-200">
              Start with a simple prompt or dive into our pro editing tools,
              <br />
              your next track is just a step away.
            </p>
            <button
              onClick={() => navigate('/create')}
              className="px-8 py-4 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold rounded-2xl hover:scale-105 transition-transform duration-200 shadow-lg shadow-pink-500/25 animate-fade-in-up animation-delay-300 button-ripple hover-glow"
            >
              Start Creating
            </button>
          </div>
        </div>
      </div>

      {/* Recent Creations */}
      <div className="px-8 py-12">
        <div className="flex items-center gap-3 mb-6 animate-slide-in-left">
          <Clock className="w-6 h-6 text-pink-400" />
          <h2 className="text-2xl font-bold text-white">Recent Creations</h2>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {recentSongs.map((song, index) => (
            <div
              key={song.id}
              className={`group bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-pink-500/50 transition-all duration-300 cursor-pointer hover-lift animate-fade-in-up`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => handlePlaySong(song)}
            >
              <div className="relative mb-4 overflow-hidden rounded-xl">
                <img
                  src={song.imageUrl}
                  alt={song.title}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button className="absolute bottom-4 right-4 w-12 h-12 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Music2 className="w-6 h-6 text-white" />
                </button>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{song.title}</h3>
              <p className="text-sm text-slate-400 mb-3">{song.style}</p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{song.plays.toLocaleString()} plays</span>
                <span>{song.likes} likes</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending */}
      <div className="px-8 py-12">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-orange-400" />
          <h2 className="text-2xl font-bold text-white">Trending Now</h2>
        </div>
        <div className="grid grid-cols-4 gap-6">
          {trendingSongs.map((song) => (
            <div
              key={song.id}
              className="group bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-orange-500/50 transition-all duration-300 cursor-pointer"
              onClick={() => handlePlaySong(song)}
            >
              <div className="relative">
                <img
                  src={song.imageUrl}
                  alt={song.title}
                  className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-sm font-semibold text-white mb-1">{song.title}</h3>
                  <p className="text-xs text-slate-300">{song.artist}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400 mb-2">{song.style}</p>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{(song.plays / 1000).toFixed(1)}K plays</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Brands */}
      <div className="px-8 py-12 border-t border-slate-800">
        <p className="text-center text-slate-500 text-sm mb-8">Featured in</p>
        <div className="flex items-center justify-center gap-12 opacity-40">
          <span className="text-slate-400 font-bold text-lg">WIRED</span>
          <span className="text-slate-400 font-bold text-lg">Billboard</span>
          <span className="text-slate-400 font-bold text-lg">COMPLEX</span>
          <span className="text-slate-400 font-bold text-lg">Forbes</span>
          <span className="text-slate-400 font-bold text-lg">Rolling Stone</span>
          <span className="text-slate-400 font-bold text-lg">VARIETY</span>
        </div>
      </div>
    </div>
  );
};

export default Home;
