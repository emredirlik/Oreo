import React, { useState, useEffect } from 'react';
import { Play, Heart, Share2, TrendingUp, Clock, Flame, Loader2, Filter } from 'lucide-react';
import { exploreAPI, songsAPI, socialAPI } from '../services/api';
import ShareModal from '../components/ShareModal';

const Explore = ({ setCurrentSong }) => {
  const [activeTab, setActiveTab] = useState('trending');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const userId = 'guest_user';
  const [likedSongs, setLikedSongs] = useState(new Set());
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedSongForShare, setSelectedSongForShare] = useState(null);

  const tabs = [
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'hot', label: 'Hot Right Now', icon: Flame },
    { id: 'recent', label: 'Recent', icon: Clock }
  ];

  const timeRanges = [
    { value: 'day', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'all', label: 'All Time' }
  ];

  useEffect(() => {
    loadGenres();
  }, []);

  useEffect(() => {
    loadSongs();
    checkLikedSongs();
  }, [activeTab, timeRange, selectedGenre]);

  const loadGenres = async () => {
    try {
      const { genres: genreList } = await exploreAPI.getGenres();
      setGenres(genreList || []);
    } catch (error) {
      console.error('Failed to load genres:', error);
    }
  };

  const checkLikedSongs = async () => {
    try {
      const allSongs = songs;
      const liked = new Set();
      
      for (const song of allSongs) {
        const { liked: isLiked } = await socialAPI.checkIfLiked(song.id, userId);
        if (isLiked) {
          liked.add(song.id);
        }
      }
      
      setLikedSongs(liked);
    } catch (error) {
      console.error('Failed to check liked songs:', error);
    }
  };

  const handleToggleLike = async (songId, e) => {
    e.stopPropagation();
    
    try {
      if (likedSongs.has(songId)) {
        await socialAPI.unlikeSong(songId, userId);
        setLikedSongs(prev => {
          const newSet = new Set(prev);
          newSet.delete(songId);
          return newSet;
        });
      } else {
        await socialAPI.likeSong(songId, userId);
        setLikedSongs(prev => new Set(prev).add(songId));
      }
    } catch (error) {
      console.error('Like toggle error:', error);
    }
  };

  const loadSongs = async () => {
    try {
      setLoading(true);
      let data;
      
      if (activeTab === 'trending') {
        data = await exploreAPI.getTrending(20, selectedGenre, timeRange);
      } else if (activeTab === 'hot') {
        data = await exploreAPI.getHot();
      } else {
        data = await exploreAPI.getRecent();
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
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 hover-scale ${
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
          
          {/* Filters (only for trending) */}
          {activeTab === 'trending' && (
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-slate-400" />
              
              {/* Time Range Filter */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500 transition-colors"
              >
                {timeRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
              
              {/* Genre Filter */}
              {genres.length > 0 && (
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500 transition-colors"
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
              )}
            </div>
          )}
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
                      <button 
                        onClick={(e) => handleToggleLike(song.id, e)}
                        className={`transition-all ${
                          likedSongs.has(song.id)
                            ? 'text-pink-500 hover:text-pink-600'
                            : 'text-slate-400 hover:text-pink-500'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${likedSongs.has(song.id) ? 'fill-pink-500' : ''}`} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSongForShare(song);
                          setShareModalOpen(true);
                        }}
                        className="text-slate-400 hover:text-white transition-colors"
                      >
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
      
      {/* Share Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => {
          setShareModalOpen(false);
          setSelectedSongForShare(null);
        }}
        song={selectedSongForShare}
      />
    </div>
  );
};

export default Explore;
