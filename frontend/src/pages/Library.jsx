import React, { useState, useEffect } from 'react';
import { Grid, List, Play, Heart, Share2, MoreVertical, Trash2, Loader2, Plus, Sparkles, Mic, Download, Video, Send, Star, FileAudio } from 'lucide-react';
import { songsAPI, socialAPI } from '../services/api';
import { toast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import ShareModal from '../components/ShareModal';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const Library = ({ setCurrentSong }) => {
  const [viewMode, setViewMode] = useState('grid');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const userId = 'guest_user';
  const [likedSongs, setLikedSongs] = useState(new Set());
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedSongForShare, setSelectedSongForShare] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'favorites'
  const [favoriteSongs, setFavoriteSongs] = useState(new Set());
  const [favorites, setFavorites] = useState([]);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [selectedSongForDownload, setSelectedSongForDownload] = useState(null);

  useEffect(() => {
    loadSongs();
    checkLikedSongs();
    loadFavorites();
  }, []);

  const loadSongs = async () => {
    try {
      setLoading(true);
      const data = await songsAPI.getAll();
      setSongs(data);
    } catch (error) {
      console.error('Error loading songs:', error);
      toast({
        title: 'Error',
        description: 'Failed to load songs',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const favs = await socialAPI.getFavorites(userId);
      setFavorites(favs);
      const favIds = new Set(favs.map(f => f.id));
      setFavoriteSongs(favIds);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const checkLikedSongs = async () => {
    // Check which songs are liked by current user
    try {
      const allSongs = await songsAPI.getAll();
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

  const handleDownloadSong = async (song, e) => {
    e.stopPropagation();
    setSelectedSongForDownload(song);
    setDownloadModalOpen(true);
  };

  const downloadWithFormat = (format) => {
    const song = selectedSongForDownload;
    if (!song) return;

    try {
      const link = document.createElement('a');
      link.href = song.audio_url || song.audioUrl;
      link.download = `${song.title}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: `⬇️ ${format.toUpperCase()} İndiriliyor`,
        description: `${song.title} ${format} formatında indiriliyor...`
      });
      
      setDownloadModalOpen(false);
      setSelectedSongForDownload(null);
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Hata',
        description: 'İndirme başarısız oldu',
        variant: 'destructive'
      });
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
        toast({
          title: '💔 Beğeni kaldırıldı',
          description: 'Şarkı beğenilerden çıkarıldı'
        });
      } else {
        await socialAPI.likeSong(songId, userId);
        setLikedSongs(prev => new Set(prev).add(songId));
        toast({
          title: '❤️ Beğenildi!',
          description: 'Şarkı beğenilere eklendi'
        });
      }
    } catch (error) {
      console.error('Like toggle error:', error);
      toast({
        title: 'Hata',
        description: error.response?.data?.detail || 'Beğeni işlemi başarısız',
        variant: 'destructive'
      });
    }
  };

  const handleToggleFavorite = async (songId, e) => {
    e.stopPropagation();
    
    try {
      if (favoriteSongs.has(songId)) {
        await socialAPI.removeFromFavorites(userId, songId);
        setFavoriteSongs(prev => {
          const newSet = new Set(prev);
          newSet.delete(songId);
          return newSet;
        });
        toast({
          title: '⭐ Favorilerden Çıkarıldı',
          description: 'Şarkı favorilerden kaldırıldı'
        });
        loadFavorites(); // Reload favorites list
      } else {
        await socialAPI.addToFavorites(userId, songId);
        setFavoriteSongs(prev => new Set(prev).add(songId));
        toast({
          title: '⭐ Favorilere Eklendi!',
          description: 'Şarkı favorilerinize eklendi'
        });
        loadFavorites(); // Reload favorites list
      }
    } catch (error) {
      console.error('Favorite toggle error:', error);
      toast({
        title: 'Hata',
        description: 'Favori işlemi başarısız',
        variant: 'destructive'
      });
    }
  };

  const handlePlaySong = (song) => {
    console.log('Playing song:', song);
    setCurrentSong(song);
    
    // Create audio element and play
    const audio = new Audio(song.audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
    audio.play().catch(err => {
      console.error('Audio play error:', err);
      toast({
        title: 'Playback error',
        description: 'Unable to play this song',
        variant: 'destructive'
      });
    });
    
    toast({
      title: '▶️ Now playing',
      description: song.title || 'Mock Generated Song',
    });
  };

  const handleDownload = async (song, e) => {
    e.stopPropagation();
    
    try {
      const audioUrl = song.audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
      const response = await fetch(audioUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${song.title || 'song'}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: '⬇️ Download started',
        description: `${song.title} is downloading...`,
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Download failed',
        description: 'Unable to download this song',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (songId, e) => {
    e.stopPropagation();
    try {
      await songsAPI.delete(songId);
      setSongs(songs.filter(s => s.id !== songId));
      toast({
        title: 'Song Deleted',
        description: 'Song has been removed from your library',
      });
    } catch (error) {
      console.error('Error deleting song:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete song',
        variant: 'destructive'
      });
    }
  };

  const handleExtend = async (songId, e) => {
    e.stopPropagation();
    toast({
      title: '🎵 Extending song...',
      description: 'Adding 30 more seconds to your track',
    });
    // TODO: Implement extend API call
    // const result = await songsAPI.extend(songId);
  };

  const handleRemaster = async (songId, e) => {
    e.stopPropagation();
    toast({
      title: '✨ Remastering...',
      description: 'Improving audio quality with AI',
    });
    // TODO: Implement remaster API call
    // const result = await songsAPI.remaster(songId);
  };

  const handleCover = async (songId, e) => {
    e.stopPropagation();
    toast({
      title: '🎤 Creating cover...',
      description: 'Generating a new version with different vocals',
    });
    // TODO: Implement cover API call
    // const result = await songsAPI.cover(songId);
  };

  const handleCreateVideo = (song, e) => {
    e.stopPropagation();
    // Store song in localStorage for Video Creator
    localStorage.setItem('videoCreatorSong', JSON.stringify(song));
    navigate('/video-creator');
    toast({
      title: '🎬 Opening Video Creator',
      description: `Creating video for "${song.title}"`,
    });
  };

  const handleDistribute = (song, e) => {
    e.stopPropagation();
    localStorage.setItem('distributionSong', JSON.stringify(song));
    navigate('/distribution');
    toast({
      title: '📤 Opening Distribution',
      description: `Distributing "${song.title}" to platforms`,
    });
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
      <div className="px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in-down">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Library</h1>
            <p className="text-slate-400">{songs.length} songs created • {favorites.length} favorites</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'grid'
                  ? 'bg-pink-500 text-white scale-110'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:scale-105'
              }`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-pink-500 text-white scale-110'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:scale-105'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 rounded-xl font-medium transition-all hover-scale ${
              activeTab === 'all'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white'
            }`}
          >
            All Songs ({songs.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`px-6 py-3 rounded-xl font-medium transition-all hover-scale ${
              activeTab === 'favorites'
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white'
            }`}
          >
            <Star className="w-5 h-5 inline-block mr-2" />
            Favorites ({favorites.length})
          </button>
        </div>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-4 gap-6">
            {(activeTab === 'all' ? songs : favorites).map((song, index) => (
              <div
                key={song.id}
                className="group bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-pink-500/50 transition-all duration-300 hover-lift animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative">
                  <img
                    src={song.imageUrl}
                    alt={song.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300" />
                  <button
                    onClick={() => handlePlaySong(song)}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <Play className="w-6 h-6 text-white ml-1" fill="white" />
                  </button>
                  {/* Favorite Star */}
                  <button
                    onClick={(e) => handleToggleFavorite(song.id, e)}
                    className="absolute top-3 right-3 p-2 bg-black/50 rounded-full backdrop-blur-sm transition-all hover:scale-110"
                  >
                    <Star 
                      className={`w-5 h-5 transition-all ${
                        favoriteSongs.has(song.id) 
                          ? 'fill-yellow-400 text-yellow-400' 
                          : 'text-white'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-1 truncate">{song.title}</h3>
                  <p className="text-sm text-slate-400 mb-3 truncate">{song.style}</p>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 mb-3">
                    <Button
                      onClick={(e) => handleToggleLike(song.id, e)}
                      size="sm"
                      variant="outline"
                      className={`flex-1 border-white/10 text-xs transition-all ${
                        likedSongs.has(song.id)
                          ? 'bg-pink-500/20 border-pink-500/50 text-pink-400 hover:bg-pink-500/30'
                          : 'bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      <Heart 
                        className={`w-3 h-3 mr-1 transition-all ${likedSongs.has(song.id) ? 'fill-pink-400 animate-pulse' : ''}`}
                      />
                      {likedSongs.has(song.id) ? 'Beğenildi' : 'Beğen'}
                    </Button>
                    <Button
                      onClick={(e) => handleExtend(song.id, e)}
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10 text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Extend
                    </Button>
                    <Button
                      onClick={(e) => handleRemaster(song.id, e)}
                      size="sm"
                      variant="outline"
                      className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10 text-xs"
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      Remaster
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{song.plays.toLocaleString()} plays</span>
                    <span>{song.likes} likes</span>
                  </div>
                  
                  {/* Download, Share, Video, Distribution buttons */}
                  <div className="mt-3 pt-3 border-t border-slate-700/50 flex items-center gap-2">
                    <button
                      onClick={(e) => handleDownload(song, e)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors text-xs"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSongForShare(song);
                        setShareModalOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors text-xs"
                    >
                      <Share2 className="w-3 h-3" />
                      Share
                    </button>
                  </div>
                  
                  {/* Video & Distribution buttons */}
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      onClick={(e) => handleCreateVideo(song, e)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 border border-purple-500/30 rounded-lg text-purple-300 hover:text-purple-200 transition-colors text-xs"
                    >
                      <Video className="w-3 h-3" />
                      Create Video
                    </button>
                    <button
                      onClick={(e) => handleDistribute(song, e)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 hover:from-blue-500/20 hover:to-cyan-500/20 border border-blue-500/30 rounded-lg text-blue-300 hover:text-blue-200 transition-colors text-xs"
                    >
                      <Send className="w-3 h-3" />
                      Distribute
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === 'list' && (
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-900/50">
                <tr className="text-left text-sm text-slate-400">
                  <th className="px-6 py-4 w-12">#</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Style</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Plays</th>
                  <th className="px-6 py-4">Likes</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(activeTab === 'all' ? songs : favorites).map((song, index) => (
                  <tr
                    key={song.id}
                    className="border-t border-slate-700 hover:bg-slate-700/30 transition-colors group"
                  >
                    <td className="px-6 py-4 text-slate-400">{index + 1}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={song.imageUrl}
                          alt={song.title}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <h4 className="text-white font-medium">{song.title}</h4>
                          <p className="text-sm text-slate-400">{song.persona || 'Instrumental'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{song.style}</td>
                    <td className="px-6 py-4 text-slate-300">
                      {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                    </td>
                    <td className="px-6 py-4 text-slate-300">{song.plays.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-300">{song.likes}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePlaySong(song)}
                          className="p-2 text-slate-400 hover:text-white transition-colors"
                          title="Play"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-2 text-slate-400 hover:text-pink-500 transition-colors"
                          title="Like"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleCreateVideo(song, e)}
                          className="p-2 text-slate-400 hover:text-purple-400 transition-colors"
                          title="Create Video"
                        >
                          <Video className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleDistribute(song, e)}
                          className="p-2 text-slate-400 hover:text-blue-400 transition-colors"
                          title="Distribute"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-2 text-slate-400 hover:text-white transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(song.id, e)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Download Format Selection Modal */}
      <Dialog open={downloadModalOpen} onOpenChange={setDownloadModalOpen}>
        <DialogContent className="bg-slate-900 border border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <FileAudio className="w-6 h-6 text-pink-400" />
              İndirme Formatı Seçin
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {selectedSongForDownload?.title} için indirme formatı seçin
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 mt-4">
            <button
              onClick={() => downloadWithFormat('mp3')}
              className="w-full p-4 bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 border border-pink-500/50 rounded-xl transition-all hover-lift group"
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <h3 className="text-lg font-bold text-white mb-1">MP3 Format</h3>
                  <p className="text-sm text-slate-400">Standart kalite, küçük dosya boyutu</p>
                </div>
                <Download className="w-6 h-6 text-pink-400 group-hover:scale-110 transition-transform" />
              </div>
            </button>
            
            <button
              onClick={() => downloadWithFormat('wav')}
              className="w-full p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 border border-blue-500/50 rounded-xl transition-all hover-lift group"
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <h3 className="text-lg font-bold text-white mb-1">WAV Format</h3>
                  <p className="text-sm text-slate-400">Yüksek kalite, büyük dosya boyutu</p>
                </div>
                <Download className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Library;
