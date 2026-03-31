import React, { useState, useEffect } from 'react';
import { Video, Sparkles, Upload, Film, Wand2, Download, Play, Image, Music } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import { songsAPI } from '../services/api';

const VideoCreator = () => {
  const [selectedSong, setSelectedSong] = useState(null);
  const [videoStyle, setVideoStyle] = useState('cinematic');
  const [videoTheme, setVideoTheme] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showLibrary, setShowLibrary] = useState(false);
  const [librarySongs, setLibrarySongs] = useState([]);

  // Load library songs and check localStorage for pre-selected song
  useEffect(() => {
    const loadLibrary = async () => {
      try {
        const songs = await songsAPI.getAll();
        setLibrarySongs(songs);
      } catch (error) {
        console.error('Failed to load library:', error);
      }
    };

    loadLibrary();

    // Check if song was selected from Library page
    const preSelectedSong = localStorage.getItem('videoCreatorSong');
    if (preSelectedSong) {
      try {
        const song = JSON.parse(preSelectedSong);
        setSelectedSong(song);
        localStorage.removeItem('videoCreatorSong'); // Clear after use
        toast({
          title: '🎵 Song loaded',
          description: `Ready to create video for "${song.title}"`
        });
      } catch (error) {
        console.error('Failed to parse selected song:', error);
      }
    }
  }, []);

  const videoStyles = [
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-like visuals with dramatic shots' },
    { id: 'anime', name: 'Anime', description: 'Japanese animation style' },
    { id: 'abstract', name: 'Abstract', description: 'Artistic and surreal visuals' },
    { id: 'realistic', name: 'Realistic', description: 'Photo-realistic scenes' },
    { id: 'music-visualizer', name: 'Music Visualizer', description: 'Audio-reactive graphics' },
    { id: 'lyric-video', name: 'Lyric Video', description: 'Animated lyrics with visuals' },
    { id: '3d-render', name: '3D Render', description: 'Computer-generated 3D scenes' },
    { id: 'retro', name: 'Retro', description: '80s/90s aesthetic' }
  ];

  const handleSongUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedSong(file);
      setShowLibrary(false);
      toast({
        title: '🎵 Song uploaded',
        description: `${file.name} ready for video creation`
      });
    }
  };

  const selectFromLibrary = (song) => {
    setSelectedSong(song);
    setShowLibrary(false);
    toast({
      title: '🎵 Song selected',
      description: `${song.title} ready for video creation`
    });
  };

  const generateVideo = () => {
    if (!selectedSong) {
      toast({
        title: 'No song selected',
        description: 'Please upload a song first',
        variant: 'destructive'
      });
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    
    toast({
      title: '🎬 Generating music video...',
      description: 'AI is creating visuals synchronized to your music'
    });

    // Simulate video generation with progress
    const progressInterval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + 3;
      });
    }, 200);

    // Simulate AI video generation (30 seconds)
    setTimeout(() => {
      clearInterval(progressInterval);
      setGenerationProgress(100);
      
      setGeneratedVideo({
        url: 'https://www.w3schools.com/html/mov_bbb.mp4', // Mock video
        thumbnail: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=450&fit=crop',
        duration: '3:24',
        resolution: '1920x1080',
        fps: 30,
        style: videoStyle,
        theme: videoTheme || 'Auto-generated from music'
      });
      
      setIsGenerating(false);
      
      toast({
        title: '✅ Video ready!',
        description: 'Your AI-generated music video is complete'
      });
    }, 30000);
  };

  const downloadVideo = () => {
    toast({
      title: '⬇️ Downloading video...',
      description: 'HD 1080p @ 30fps'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500">
              <Video className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white">
              AI Music Video Creator
            </h1>
          </div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Transform your songs into stunning music videos with AI. Upload your track, choose a style, and let AI create professional visuals.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Input */}
          <div>
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-pink-400" />
                Create Video
              </h2>

              {/* Song Upload */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">
                  Upload Song
                </label>
                {selectedSong ? (
                  <div className="flex items-center gap-3 p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <Music className="w-8 h-8 text-pink-400" />
                    <div className="flex-1">
                      <p className="text-white font-medium">{selectedSong.name || selectedSong.title}</p>
                      <p className="text-xs text-slate-400">
                        {selectedSong.size ? `${(selectedSong.size / 1024 / 1024).toFixed(2)} MB` : selectedSong.duration}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedSong(null)}
                      className="text-slate-400 hover:text-red-400"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block">
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleSongUpload}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center cursor-pointer hover:border-pink-500 transition-colors">
                        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <p className="text-white font-medium mb-1">Upload your song</p>
                        <p className="text-sm text-slate-400">MP3, WAV, FLAC</p>
                      </div>
                    </label>
                    
                    {/* OR Divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-700"></div>
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="px-2 bg-slate-900 text-slate-400">OR</span>
                      </div>
                    </div>
                    
                    {/* Select from Library */}
                    <button
                      onClick={() => setShowLibrary(!showLibrary)}
                      className="w-full p-4 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 hover:border-pink-500 transition-all flex items-center justify-center gap-2 text-white"
                    >
                      <Music className="w-5 h-5" />
                      Select from Library
                    </button>
                    
                    {/* Library Modal */}
                    {showLibrary && (
                      <div className="mt-3 p-4 bg-slate-800 rounded-xl border border-slate-700 max-h-64 overflow-y-auto">
                        <p className="text-sm font-semibold text-white mb-3">Your Library</p>
                        <div className="space-y-2">
                          {librarySongs.map((song) => (
                            <button
                              key={song.id}
                              onClick={() => selectFromLibrary(song)}
                              className="w-full flex items-center gap-3 p-3 bg-slate-900 hover:bg-slate-700 rounded-lg transition-colors text-left"
                            >
                              <Music className="w-5 h-5 text-pink-400" />
                              <div className="flex-1">
                                <p className="text-sm text-white font-medium">{song.title}</p>
                                <p className="text-xs text-slate-400">{song.artist} • {song.duration}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Video Style */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">
                  Video Style
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {videoStyles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setVideoStyle(style.id)}
                      className={`p-4 rounded-xl text-left transition-all ${
                        videoStyle === style.id
                          ? 'bg-gradient-to-br from-pink-500 to-purple-500 text-white border-2 border-transparent'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-2 border-transparent hover:border-slate-600'
                      }`}
                    >
                      <p className="font-semibold text-sm mb-1">{style.name}</p>
                      <p className="text-xs opacity-80">{style.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Video Theme */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-white mb-3">
                  Video Theme (Optional)
                </label>
                <textarea
                  value={videoTheme}
                  onChange={(e) => setVideoTheme(e.target.value)}
                  placeholder="e.g., Space exploration, Ocean waves, City nightlife..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 outline-none focus:border-pink-500 resize-none"
                  rows="3"
                />
              </div>

              {/* Generate Button */}
              <Button
                onClick={generateVideo}
                disabled={isGenerating || !selectedSong}
                className="w-full py-6 text-lg bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Generating... {generationProgress}%
                  </>
                ) : (
                  <>
                    <Film className="w-5 h-5 mr-2" />
                    Generate Music Video
                  </>
                )}
              </Button>

              {/* Progress Bar */}
              {isGenerating && (
                <div className="mt-4">
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-300"
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2 text-center">
                    Creating visuals synchronized to your music...
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right - Preview */}
          <div>
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Video className="w-6 h-6 text-purple-400" />
                Preview
              </h2>

              {generatedVideo ? (
                <div className="space-y-6">
                  {/* Video Player */}
                  <div className="relative aspect-video bg-black rounded-xl overflow-hidden group">
                    <img
                      src={generatedVideo.thumbnail}
                      alt="Video thumbnail"
                      className="w-full h-full object-cover"
                    />
                    <button className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-20 h-20 text-white" fill="white" />
                    </button>
                  </div>

                  {/* Video Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Duration:</span>
                      <span className="text-white font-medium">{generatedVideo.duration}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Resolution:</span>
                      <span className="text-white font-medium">{generatedVideo.resolution}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Style:</span>
                      <span className="text-white font-medium capitalize">{generatedVideo.style}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">FPS:</span>
                      <span className="text-white font-medium">{generatedVideo.fps}</span>
                    </div>
                  </div>

                  {/* Download Buttons */}
                  <div className="space-y-3">
                    <Button
                      onClick={downloadVideo}
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download HD (1080p)
                    </Button>
                    <Button
                      onClick={downloadVideo}
                      variant="outline"
                      className="w-full border-slate-700 text-white hover:bg-slate-800"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download 4K (2160p)
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-slate-800 rounded-xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-center p-8">
                  <Film className="w-16 h-16 text-slate-600 mb-4" />
                  <p className="text-white font-medium mb-2">No video generated yet</p>
                  <p className="text-sm text-slate-400">
                    Upload a song and generate your AI music video
                  </p>
                </div>
              )}
            </div>

            {/* Features */}
            <div className="mt-6 bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-800 p-6">
              <h3 className="text-lg font-bold text-white mb-4">Features</h3>
              <ul className="space-y-3">
                {[
                  'AI-generated visuals synchronized to music',
                  'Multiple artistic styles (8+ options)',
                  'HD & 4K export options',
                  'Automatic beat detection',
                  'Scene transitions matching tempo',
                  'Professional color grading',
                  'Ready to upload to YouTube/Instagram'
                ].map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-pink-400 mt-0.5">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCreator;
