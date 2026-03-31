import React, { useState, useEffect } from 'react';
import {
  Music2, Calendar, Globe, Upload, CheckCircle2, Clock, BarChart3,
  Users, AlertCircle, ExternalLink, Copy, Check
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import { distributionAPI, songsAPI } from '../services/api';

const Distribution = () => {
  const [activeTab, setActiveTab] = useState('new-release');
  const [releases, setReleases] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [songs, setSongs] = useState([]);
  
  // Form state
  const [selectedSong, setSelectedSong] = useState(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [albumArtwork, setAlbumArtwork] = useState(null);
  const [artworkPreview, setArtworkPreview] = useState(null);
  const [metadata, setMetadata] = useState({
    artist: '',
    albumTitle: '',
    genre: 'Pop',
    releaseDate: new Date().toISOString().split('T')[0],
    language: 'en',
    explicit: false,
    copyright: '© 2025 All Rights Reserved',
    isrc: '',
    upc: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const genres = [
    'Pop', 'Rock', 'Hip Hop', 'Electronic', 'R&B', 'Jazz', 'Classical',
    'Country', 'Metal', 'Folk', 'Blues', 'Reggae', 'Indie', 'Alternative'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [platformsData, releasesData, songsData] = await Promise.all([
        distributionAPI.getPlatforms(),
        distributionAPI.getAllReleases(),
        songsAPI.getAll()
      ]);
      
      setPlatforms(platformsData.platforms || []);
      setReleases(releasesData || []);
      setSongs(songsData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load distribution data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePlatform = (platformId) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };
  
  const handleArtworkUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAlbumArtwork(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setArtworkPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitRelease = async () => {
    if (!selectedSong) {
      toast({
        title: 'No song selected',
        description: 'Please select a song to distribute',
        variant: 'destructive'
      });
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast({
        title: 'No platforms selected',
        description: 'Please select at least one platform',
        variant: 'destructive'
      });
      return;
    }
    
    if (!albumArtwork) {
      toast({
        title: 'Album artwork required',
        description: 'Please upload an album cover image',
        variant: 'destructive'
      });
      return;
    }
    
    if (!metadata.artist || !metadata.albumTitle) {
      toast({
        title: 'Missing information',
        description: 'Please fill in artist name and album title',
        variant: 'destructive'
      });
      return;
    }

    try {
      setSubmitting(true);
      
      const releaseData = {
        songId: selectedSong.id,
        title: selectedSong.title,
        artist: metadata.artist || 'Unknown Artist',
        albumTitle: metadata.albumTitle,
        genre: metadata.genre,
        releaseDate: metadata.releaseDate,
        language: metadata.language,
        explicit: metadata.explicit,
        copyright: metadata.copyright,
        platforms: selectedPlatforms
      };

      const release = await distributionAPI.createRelease(releaseData);
      
      toast({
        title: '🎉 Distribution Created!',
        description: `ISRC: ${release.isrc} | UPC: ${release.upc}`,
        duration: 5000
      });

      // Reset form
      setSelectedSong(null);
      setSelectedPlatforms([]);
      setActiveTab('my-releases');
      loadData();

    } catch (error) {
      console.error('Failed to create release:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to create release',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
      processing: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      live: 'text-green-400 bg-green-500/10 border-green-500/30',
      failed: 'text-red-400 bg-red-500/10 border-red-500/30'
    };
    return colors[status] || colors.pending;
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      processing: Upload,
      live: CheckCircle2,
      failed: AlertCircle
    };
    const Icon = icons[status] || Clock;
    return Icon;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="mb-8 animate-fade-in-down">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <Globe className="w-10 h-10 text-pink-400" />
            Distribution
          </h1>
          <p className="text-slate-400">
            Distribute your music to streaming platforms worldwide
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setActiveTab('new-release')}
            className={`px-6 py-3 rounded-xl font-medium transition-all hover-scale ${
              activeTab === 'new-release'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-5 h-5 inline-block mr-2" />
            New Release
          </button>
          <button
            onClick={() => setActiveTab('my-releases')}
            className={`px-6 py-3 rounded-xl font-medium transition-all hover-scale ${
              activeTab === 'my-releases'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white'
            }`}
          >
            <Music2 className="w-5 h-5 inline-block mr-2" />
            My Releases ({releases.length})
          </button>
        </div>

        {/* New Release Tab */}
        {activeTab === 'new-release' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
            {/* Song Selection */}
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Music2 className="w-5 h-5 text-pink-400" />
                Select Song
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                {songs.map(song => (
                  <div
                    key={song.id}
                    onClick={() => setSelectedSong(song)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover-lift ${
                      selectedSong?.id === song.id
                        ? 'border-pink-500 bg-pink-500/10'
                        : 'border-slate-700 bg-slate-900/30 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={song.imageUrl}
                        alt={song.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="text-white font-semibold">{song.title}</h3>
                        <p className="text-sm text-slate-400">{song.style}</p>
                      </div>
                      {selectedSong?.id === song.id && (
                        <CheckCircle2 className="w-5 h-5 text-pink-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Selection */}
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-pink-400" />
                Select Platforms
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                {platforms.map(platform => (
                  <div
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover-lift ${
                      selectedPlatforms.includes(platform.id)
                        ? 'border-pink-500 bg-pink-500/10'
                        : 'border-slate-700 bg-slate-900/30 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-white font-semibold">{platform.name}</h3>
                      {selectedPlatforms.includes(platform.id) && (
                        <CheckCircle2 className="w-5 h-5 text-pink-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{platform.description}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      ⏱️ {platform.processingTime}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Album Artwork Upload */}
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-pink-400" />
                Album Artwork *
              </h2>
              
              <div className="flex gap-6 items-start">
                {/* Preview */}
                <div className="flex-shrink-0">
                  {artworkPreview ? (
                    <div className="relative group">
                      <img
                        src={artworkPreview}
                        alt="Album Artwork Preview"
                        className="w-40 h-40 rounded-xl object-cover border-2 border-pink-500/50"
                      />
                      <button
                        onClick={() => {
                          setAlbumArtwork(null);
                          setArtworkPreview(null);
                        }}
                        className="absolute top-2 right-2 p-2 bg-red-500/90 hover:bg-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-40 h-40 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center bg-slate-900/50">
                      <Music2 className="w-12 h-12 text-slate-600" />
                    </div>
                  )}
                </div>
                
                {/* Upload Button & Info */}
                <div className="flex-1">
                  <input
                    type="file"
                    id="artwork-upload"
                    accept="image/*"
                    onChange={handleArtworkUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="artwork-upload"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold rounded-xl cursor-pointer transition-all hover-lift"
                  >
                    <Upload className="w-5 h-5" />
                    {artworkPreview ? 'Change Artwork' : 'Upload Artwork'}
                  </label>
                  
                  <div className="mt-4 space-y-2 text-sm text-slate-400">
                    <p>✓ Minimum 3000x3000px recommended</p>
                    <p>✓ Square format (1:1 ratio)</p>
                    <p>✓ JPG or PNG format</p>
                    <p>✓ Max file size: 10MB</p>
                  </div>
                  
                  {albumArtwork && (
                    <div className="mt-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <p className="text-sm text-green-400">
                        ✓ {albumArtwork.name} ({(albumArtwork.size / 1024).toFixed(1)} KB)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Form */}
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-pink-400" />
                Release Details
              </h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Artist Name *
                    </label>
                    <input
                      type="text"
                      value={metadata.artist}
                      onChange={(e) => setMetadata({...metadata, artist: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500"
                      placeholder="Your Artist Name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Album Title
                    </label>
                    <input
                      type="text"
                      value={metadata.albumTitle}
                      onChange={(e) => setMetadata({...metadata, albumTitle: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500"
                      placeholder="Single, EP, or Album name"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Genre *
                    </label>
                    <select
                      value={metadata.genre}
                      onChange={(e) => setMetadata({...metadata, genre: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500"
                    >
                      {genres.map(genre => (
                        <option key={genre} value={genre}>{genre}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Release Date *
                    </label>
                    <input
                      type="date"
                      value={metadata.releaseDate}
                      onChange={(e) => setMetadata({...metadata, releaseDate: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">
                    Copyright Notice
                  </label>
                  <input
                    type="text"
                    value={metadata.copyright}
                    onChange={(e) => setMetadata({...metadata, copyright: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white outline-none focus:border-pink-500"
                    placeholder="© 2025 Your Name. All Rights Reserved."
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="explicit"
                    checked={metadata.explicit}
                    onChange={(e) => setMetadata({...metadata, explicit: e.target.checked})}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <label htmlFor="explicit" className="text-white text-sm">
                    This song contains explicit content
                  </label>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmitRelease}
              disabled={!selectedSong || selectedPlatforms.length === 0 || submitting}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed button-ripple"
            >
              {submitting ? (
                <>
                  <Clock className="w-5 h-5 mr-2 animate-spin" />
                  Creating Distribution...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Submit to {selectedPlatforms.length} Platform{selectedPlatforms.length !== 1 ? 's' : ''}
                </>
              )}
            </Button>
          </div>
        )}

        {/* My Releases Tab */}
        {activeTab === 'my-releases' && (
          <div className="space-y-6 animate-fade-in-up">
            {releases.length === 0 ? (
              <div className="text-center py-20">
                <Music2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No releases yet</h3>
                <p className="text-slate-400 mb-6">
                  Start distributing your music to streaming platforms
                </p>
                <Button
                  onClick={() => setActiveTab('new-release')}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  Create First Release
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {releases.map((release, index) => {
                  const StatusIcon = getStatusIcon(release.status);
                  
                  return (
                    <div
                      key={release.id}
                      className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-pink-500/50 transition-all hover-lift animate-fade-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start gap-6">
                        <img
                          src={release.metadata?.imageUrl || 'https://via.placeholder.com/150'}
                          alt={release.title}
                          className="w-24 h-24 rounded-lg object-cover"
                        />
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                {release.title}
                              </h3>
                              <p className="text-slate-400">by {release.artist}</p>
                            </div>
                            
                            <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${getStatusColor(release.status)}`}>
                              <StatusIcon className="w-4 h-4" />
                              <span className="text-sm font-semibold capitalize">{release.status}</span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 mb-4">
                            <div className="p-3 bg-slate-900/50 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">ISRC</p>
                              <p className="text-sm font-mono text-white">{release.isrc}</p>
                            </div>
                            <div className="p-3 bg-slate-900/50 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">UPC</p>
                              <p className="text-sm font-mono text-white">{release.upc}</p>
                            </div>
                            <div className="p-3 bg-slate-900/50 rounded-lg">
                              <p className="text-xs text-slate-400 mb-1">Platforms</p>
                              <p className="text-sm text-white">{release.platforms.length} selected</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {release.platforms.map(platformId => {
                              const platform = platforms.find(p => p.id === platformId);
                              return platform ? (
                                <span
                                  key={platformId}
                                  className="px-3 py-1 bg-slate-700/50 rounded-full text-xs text-slate-300"
                                >
                                  {platform.name}
                                </span>
                              ) : null;
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Distribution;
