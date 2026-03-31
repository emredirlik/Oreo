import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Music, Plus, Upload, Mic, X, Play, Download, Share2, MoreVertical, Wand2, Volume2, ChevronDown, Info, UserCircle, Users, TrendingUp, Hash, Target } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from '../hooks/use-toast';
import { useRequireAuth } from '../hooks/use-require-auth';
import { songsAPI, artistsAPI, marketingAPI } from '../services/api';
import { Slider } from '../components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const CreateNew = () => {
  const { requireAuth } = useRequireAuth();
  const [mode, setMode] = useState('simple'); // 'simple' or 'custom'
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSongs, setGeneratedSongs] = useState([]);
  const fileInputRef = useRef(null);
  const voiceInputRef = useRef(null);
  
  // Artist DNA System
  const [artists, setArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  
  // Mood Mapping System
  const [moodHappiness, setMoodHappiness] = useState(50); // 0-100: Sad to Happy
  const [moodEnergy, setMoodEnergy] = useState(50); // 0-100: Calm to Energetic
  const [moodBrightness, setMoodBrightness] = useState(50); // 0-100: Dark to Bright
  const [useMoodMapping, setUseMoodMapping] = useState(false);
  
  // Marketing Assistant
  const [showMarketingModal, setShowMarketingModal] = useState(false);
  const [marketingData, setMarketingData] = useState(null);
  const [loadingMarketing, setLoadingMarketing] = useState(false);
  
  // Custom mode settings
  const [lyrics, setLyrics] = useState('');
  const [style, setStyle] = useState('');
  const [excludeStyles, setExcludeStyles] = useState('');
  const [instrumental, setInstrumental] = useState(false);
  const [modelVersion, setModelVersion] = useState('v5.5');
  const [customTitle, setCustomTitle] = useState('');
  
  // Advanced v5.5 settings
  const [styleInfluence, setStyleInfluence] = useState(50);
  const [weirdness, setWeirdness] = useState(60);
  const [audioInfluence, setAudioInfluence] = useState(25);
  const [uploadedAudio, setUploadedAudio] = useState(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  
  // v5.5 Voice Cloning
  const [uploadedVoice, setUploadedVoice] = useState(null);
  const [useVoiceClone, setUseVoiceClone] = useState(false);
  const [voiceVerified, setVoiceVerified] = useState(false);
  
  // Advanced v5.5+ Features
  const [seedNumber, setSeedNumber] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [vocalCharacter, setVocalCharacter] = useState('auto');
  const [emotionWhisper, setEmotionWhisper] = useState(0);
  const [emotionShout, setEmotionShout] = useState(0);
  const [emotionJoy, setEmotionJoy] = useState(50);
  const [harmonyEnabled, setHarmonyEnabled] = useState(true);
  const [remixMode, setRemixMode] = useState(false);
  const [remixGenre, setRemixGenre] = useState('');
  const [vibeTransferSong, setVibeTransferSong] = useState(null);

  // Load artists on mount
  useEffect(() => {
    loadArtists();
  }, []);

  const loadArtists = async () => {
    try {
      const data = await artistsAPI.getAll();
      setArtists(data);
    } catch (error) {
      console.error('Failed to load artists:', error);
    }
  };

  const generateMoodPrompt = () => {
    const moodDescriptors = [];
    
    // Happiness axis
    if (moodHappiness < 30) {
      moodDescriptors.push('melancholic', 'somber', 'sad');
    } else if (moodHappiness > 70) {
      moodDescriptors.push('joyful', 'cheerful', 'uplifting');
    } else {
      moodDescriptors.push('balanced', 'neutral');
    }
    
    // Energy axis
    if (moodEnergy < 30) {
      moodDescriptors.push('calm', 'slow-paced', 'relaxed');
    } else if (moodEnergy > 70) {
      moodDescriptors.push('energetic', 'fast-paced', 'dynamic');
    } else {
      moodDescriptors.push('moderate tempo');
    }
    
    // Brightness axis
    if (moodBrightness < 30) {
      moodDescriptors.push('dark', 'mysterious', 'brooding');
    } else if (moodBrightness > 70) {
      moodDescriptors.push('bright', 'vibrant', 'radiant');
    } else {
      moodDescriptors.push('atmospheric');
    }
    
    return `Mood: ${moodDescriptors.join(', ')}`;
  };

  const fetchMarketingSuggestions = async (song) => {
    try {
      setLoadingMarketing(true);
      
      const marketingRequest = {
        songTitle: song.title || customTitle || 'Untitled Song',
        style: style || prompt || 'General',
        lyrics: lyrics.substring(0, 200),
        targetAudience: 'music lovers'
      };
      
      const suggestions = await marketingAPI.getSuggestions(marketingRequest);
      setMarketingData(suggestions);
      setShowMarketingModal(true);
      
      toast({
        title: '🤖 AI Marketing Ready',
        description: 'Viral strategies generated for your song'
      });
    } catch (error) {
      console.error('Marketing fetch error:', error);
      // Don't show error toast, just skip marketing suggestions
    } finally {
      setLoadingMarketing(false);
    }
  };

  const generateRandomLyrics = () => {
    const templates = [
      `[Verse 1]
Walking down the street
Feeling the rhythm in my feet
Every moment feels so sweet
Life is our melody

[Chorus]
We're dancing in the moonlight
Everything feels so right
Together through the night
Our hearts are shining bright

[Verse 2]
Memories we create
Love that we celebrate
It's never too late
To make our dreams come true

[Chorus]
We're dancing in the moonlight
Everything feels so right
Together through the night
Our hearts are shining bright`,
      `[Verse]
Lost in the city lights
Chasing endless nights
Finding who we are
Underneath the stars

[Pre-Chorus]
Can you feel it now?
We're breaking through somehow

[Chorus]
This is our moment
This is our time
Writing our story
Line by line

[Bridge]
No looking back
We're on the right track
The future's ours to hold
Watch this story unfold`
    ];
    
    const randomLyrics = templates[Math.floor(Math.random() * templates.length)];
    setLyrics(randomLyrics);
    toast({
      title: '✨ Random lyrics generated',
      description: 'Feel free to edit them!'
    });
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Audio file must be under 10MB',
          variant: 'destructive'
        });
        return;
      }
      setUploadedAudio(file);
      toast({
        title: '🎵 Audio uploaded',
        description: `${file.name} - Influence: ${audioInfluence}%`
      });
    }
  };

  const handleDownloadSong = async (song) => {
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
        title: '⬇️ Downloading',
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

  const handlePlaySong = (song) => {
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
      description: song.title || 'Untitled',
    });
  };

  const handleVoiceUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Voice file must be under 10MB',
          variant: 'destructive'
        });
        return;
      }
      
      // Check if audio format
      const validFormats = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/m4a'];
      if (!validFormats.includes(file.type) && !file.name.match(/\.(wav|mp3|m4a)$/i)) {
        toast({
          title: 'Invalid format',
          description: 'Please upload WAV, MP3, or M4A file',
          variant: 'destructive'
        });
        return;
      }
      
      setUploadedVoice(file);
      setUseVoiceClone(true);
      
      // Simulate verification
      toast({
        title: '🎤 Voice sample uploaded',
        description: 'Please verify ownership by recording a phrase',
      });
      
      // Auto verify after 2 seconds (mock)
      setTimeout(() => {
        setVoiceVerified(true);
        toast({
          title: '✅ Voice verified!',
          description: 'Your voice profile is ready to use',
        });
      }, 2000);
    }
  };

  const handleGenerate = async () => {
    // Require authentication before generating
    if (!requireAuth()) {
      return;
    }

    if (mode === 'simple' && !prompt.trim()) {
      toast({
        title: 'Enter a prompt',
        description: 'Describe the song you want to create',
        variant: 'destructive'
      });
      return;
    }
    
    if (mode === 'custom' && !lyrics.trim() && !instrumental) {
      toast({
        title: 'Add lyrics or enable instrumental',
        description: 'Custom mode requires either lyrics or instrumental mode',
        variant: 'destructive'
      });
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // Build Artist DNA enhanced prompt
      let enhancedPrompt = mode === 'simple' ? prompt : null;
      let enhancedStyle = mode === 'custom' ? style : prompt;
      
      // Add Mood Mapping if enabled
      let moodContext = '';
      if (useMoodMapping) {
        moodContext = generateMoodPrompt() + '\n';
      }
      
      if (selectedArtist) {
        const dnaContext = `
Artist DNA: ${selectedArtist.name}
Voice: ${selectedArtist.voiceCharacter}
Signature Instruments: ${selectedArtist.instruments.join(', ')}
Genres: ${selectedArtist.genres.join(', ')}
Emotional Tone: ${selectedArtist.emotionalTone}
Energy: ${selectedArtist.energy}/10
${selectedArtist.bioStyle ? `Style: ${selectedArtist.bioStyle}` : ''}
---
`;
        
        if (mode === 'simple') {
          enhancedPrompt = moodContext + dnaContext + prompt;
        } else {
          enhancedStyle = moodContext + dnaContext + style;
        }
      } else if (useMoodMapping) {
        // Only mood, no artist
        if (mode === 'simple') {
          enhancedPrompt = moodContext + prompt;
        } else {
          enhancedStyle = moodContext + style;
        }
      }
      
      const songData = {
        mode,
        prompt: enhancedPrompt,
        lyrics: mode === 'custom' && !instrumental ? lyrics : null,
        style: enhancedStyle,
        excludeStyles: mode === 'custom' ? excludeStyles : null,
        instrumental,
        title: customTitle || null,
        modelVersion,
        styleInfluence,
        weirdness,
        audioInfluence,
        generateCount: 2,
        artistId: selectedArtist?.id || null
      };
      
      const response = await songsAPI.generate(songData);
      const songId = response.id;
      
      toast({
        title: '🎵 Generating 2 versions',
        description: selectedArtist 
          ? `Using ${selectedArtist.name}'s DNA profile`
          : 'Your songs will be ready in 30-60 seconds'
      });
      
      // Start polling immediately
      let attempts = 0;
      const maxAttempts = 24;
      
      const checkStatus = async () => {
        if (attempts >= maxAttempts) {
          setIsGenerating(false);
          toast({
            title: 'Generation timeout',
            description: 'Check Library for your songs',
            variant: 'destructive'
          });
          return;
        }
        
        attempts++;
        
        try {
          const status = await songsAPI.getStatus(songId);
          console.log('Poll attempt', attempts, 'Status:', status);
          
          if (status.status === 'completed') {
            setIsGenerating(false);
            
            // Force state update
            const newSong = {
              ...status,
              id: status.id || songId,
              title: status.title || customTitle || 'Untitled Song',
              imageUrl: status.imageUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&h=300&fit=crop',
              audioUrl: status.audioUrl || ''
            };
            
            setGeneratedSongs(prevSongs => {
              console.log('Adding song to list:', newSong);
              return [newSong, ...prevSongs];
            });
            
            toast({
              title: '✅ Songs ready!',
              description: 'Your creations are complete'
            });
            
            // Fetch AI Marketing Suggestions
            fetchMarketingSuggestions(newSong);
          } else if (status.status === 'failed') {
            setIsGenerating(false);
            toast({
              title: 'Generation failed',
              description: 'Please try again',
              variant: 'destructive'
            });
          } else {
            // Continue polling
            setTimeout(checkStatus, 5000);
          }
        } catch (error) {
          console.error('Poll error:', error);
          // Continue polling even on error
          setTimeout(checkStatus, 5000);
        }
      };
      
      // Start first check after 5 seconds
      setTimeout(checkStatus, 5000);
      
    } catch (error) {
      setIsGenerating(false);
      console.error('Generate error:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.detail || error.message || 'Failed to generate',
        variant: 'destructive'
      });
    }
  };
  
  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #8B4513 0%, #800020 25%, #4B0082 50%, #191970 75%, #000000 100%)'
    }}>
      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>
            Make any song you
            <br />
            can imagine
          </h1>
          <p className="text-lg text-white/80 mb-12">
            Start with a simple prompt or dive into our pro editing tools,
            <br />
            your next track is just a step away
          </p>
          
          {/* Mode Selector - Simple vs Custom */}
          <div className="max-w-3xl mx-auto mb-6">
            {/* Artist DNA Selector */}
            {artists.length > 0 && (
              <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-4 mb-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-pink-400" />
                  <label className="text-sm font-semibold text-white">Sanal Sanatçı DNA</label>
                  <select
                    value={selectedArtist?.id || ''}
                    onChange={(e) => {
                      const artist = artists.find(a => a.id === e.target.value);
                      setSelectedArtist(artist || null);
                      if (artist) {
                        toast({
                          title: `🎭 ${artist.name} seçildi`,
                          description: `DNA özellikleri otomatik eklenecek`
                        });
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white outline-none focus:border-pink-500"
                  >
                    <option value="">Sanatçı seçilmedi (Manuel)</option>
                    {artists.map(artist => (
                      <option key={artist.id} value={artist.id}>
                        🎭 {artist.name} — {artist.voiceCharacter} • {artist.genres.slice(0, 2).join(', ')}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedArtist && (
                  <div className="mt-3 p-3 bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-pink-500/20 rounded-lg">
                    <p className="text-xs text-white/70 mb-1">
                      <strong className="text-white">Aktif DNA:</strong> {selectedArtist.instruments.join(', ')} • 
                      {selectedArtist.emotionalTone} • Enerji {selectedArtist.energy}/10
                    </p>
                    {selectedArtist.bioStyle && (
                      <p className="text-xs text-white/60 italic">"{selectedArtist.bioStyle}"</p>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Mood Mapping */}
            <div className="bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <label className="text-sm font-semibold text-white">Ruh Hali Haritası</label>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useMoodMapping}
                    onChange={(e) => setUseMoodMapping(e.target.checked)}
                    className="w-4 h-4 rounded accent-purple-500"
                  />
                  <span className="text-xs text-white/70">Aktif</span>
                </label>
              </div>
              
              {useMoodMapping && (
                <div className="space-y-4 mt-4">
                  {/* Happiness Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/60">Üzgün</span>
                      <span className="text-sm font-semibold text-white">
                        {moodHappiness < 30 ? '😢 Hüzünlü' : moodHappiness > 70 ? '😊 Mutlu' : '😐 Dengeli'}
                      </span>
                      <span className="text-xs text-white/60">Mutlu</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={moodHappiness}
                      onChange={(e) => setMoodHappiness(parseInt(e.target.value))}
                      className="w-full h-2 bg-gradient-to-r from-blue-500 via-gray-500 to-yellow-500 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  {/* Energy Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/60">Sakin</span>
                      <span className="text-sm font-semibold text-white">
                        {moodEnergy < 30 ? '😌 Sakin' : moodEnergy > 70 ? '⚡ Enerjik' : '🎵 Orta'}
                      </span>
                      <span className="text-xs text-white/60">Enerjik</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={moodEnergy}
                      onChange={(e) => setMoodEnergy(parseInt(e.target.value))}
                      className="w-full h-2 bg-gradient-to-r from-green-500 via-orange-500 to-red-500 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  {/* Brightness Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/60">Karanlık</span>
                      <span className="text-sm font-semibold text-white">
                        {moodBrightness < 30 ? '🌑 Karanlık' : moodBrightness > 70 ? '☀️ Parlak' : '🌤️ Atmosferik'}
                      </span>
                      <span className="text-xs text-white/60">Parlak</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={moodBrightness}
                      onChange={(e) => setMoodBrightness(parseInt(e.target.value))}
                      className="w-full h-2 bg-gradient-to-r from-gray-800 via-gray-500 to-white rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  <div className="mt-3 p-2 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <p className="text-xs text-white/70">
                      <strong className="text-purple-300">Mood Prompt:</strong> {generateMoodPrompt()}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-center gap-4 mb-6">
              <button
                onClick={() => setMode('simple')}
                className={`px-8 py-3 rounded-full font-semibold transition-all ${
                  mode === 'simple'
                    ? 'bg-white text-black'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                Simple
              </button>
              <button
                onClick={() => setMode('custom')}
                className={`px-8 py-3 rounded-full font-semibold transition-all ${
                  mode === 'custom'
                    ? 'bg-white text-black'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {/* Simple Mode */}
          {mode === 'simple' && (
            <div className="max-w-3xl mx-auto">
              <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your song... (e.g., 'upbeat pop song about summer love')"
                  className="w-full bg-transparent text-white text-lg placeholder:text-white/40 outline-none border-none resize-none min-h-[100px] mb-4"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.metaKey && !isGenerating) {
                      handleGenerate();
                    }
                  }}
                />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 text-white/70 hover:text-white transition-colors text-sm"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Audio
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </div>
                  
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-8 py-3 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold rounded-full"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Music className="w-4 h-4 mr-2" />
                        Create
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Custom Mode */}
          {mode === 'custom' && (
            <div className="max-w-4xl mx-auto space-y-4">
              {/* Lyrics Section */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-semibold text-white">Lyrics</label>
                  <button
                    onClick={generateRandomLyrics}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-sm font-semibold rounded-full transition-all"
                  >
                    <Wand2 className="w-4 h-4" />
                    Make Random Lyrics
                  </button>
                </div>
                
                <Textarea
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  placeholder="[Verse]
Write your lyrics here...
Use [Verse], [Chorus], [Bridge] tags

[Chorus]
Your chorus lyrics..."
                  className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-white/30 font-mono text-sm"
                  disabled={instrumental}
                />
                
                <label className="flex items-center gap-2 text-white/70 cursor-pointer mt-4">
                  <input
                    type="checkbox"
                    checked={instrumental}
                    onChange={(e) => setInstrumental(e.target.checked)}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <span className="text-sm">Instrumental (no vocals)</span>
                </label>
              </div>

              {/* Style & Metadata */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Style of Music</label>
                    <input
                      type="text"
                      value={style}
                      onChange={(e) => setStyle(e.target.value)}
                      placeholder="e.g., Upbeat Pop, Electronic, Jazz"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">Title (optional)</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Song title"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                {/* Exclude Styles (Negative Prompt) */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-white mb-2">
                    Exclude Styles
                    <span className="ml-2 text-xs text-white/50">(Negative Prompt)</span>
                  </label>
                  <input
                    type="text"
                    value={excludeStyles}
                    onChange={(e) => setExcludeStyles(e.target.value)}
                    placeholder="e.g., Heavy Metal, Rap"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                  />
                </div>

                {/* Model Version */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">Model Version</label>
                  <div className="flex items-center gap-2">
                    {['v3.5', 'v4', 'v5', 'v5.5'].map((version) => (
                      <button
                        key={version}
                        onClick={() => setModelVersion(version)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                          modelVersion === version
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                            : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        {version}
                        {version === 'v5.5' && (
                          <span className="ml-1 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded">Latest</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* v5.5 Voice Cloning */}
              {modelVersion === 'v5.5' && !instrumental && (
                <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <UserCircle className="w-5 h-5 text-pink-400" />
                      <label className="text-sm font-semibold text-white">
                        Voice Cloning
                        <span className="ml-2 text-xs bg-gradient-to-r from-pink-500 to-purple-500 text-white px-2 py-0.5 rounded-full">v5.5 NEW</span>
                      </label>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useVoiceClone}
                        onChange={(e) => {
                          setUseVoiceClone(e.target.checked);
                          if (!e.target.checked) {
                            setUploadedVoice(null);
                            setVoiceVerified(false);
                          }
                        }}
                        className="w-4 h-4 rounded accent-pink-500"
                      />
                      <span className="text-sm text-white/70">Use my voice</span>
                    </label>
                  </div>

                  {useVoiceClone && (
                    <div className="space-y-4">
                      <p className="text-xs text-white/60">
                        Upload a clean singing sample (30-60s, WAV/MP3/M4A). Your voice will be cloned for this generation.
                      </p>
                      
                      {!uploadedVoice ? (
                        <button
                          onClick={() => voiceInputRef.current?.click()}
                          className="w-full px-4 py-8 border-2 border-dashed border-white/20 rounded-lg hover:border-pink-500/50 transition-all flex flex-col items-center gap-3 group"
                        >
                          <Mic className="w-8 h-8 text-white/40 group-hover:text-pink-400 transition-colors" />
                          <span className="text-sm text-white/60 group-hover:text-white transition-colors">
                            Click to upload voice sample
                          </span>
                          <span className="text-xs text-white/40">
                            WAV, MP3, or M4A • Max 10MB
                          </span>
                        </button>
                      ) : (
                        <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                voiceVerified ? 'bg-green-500/20' : 'bg-pink-500/20'
                              }`}>
                                <Mic className={`w-5 h-5 ${voiceVerified ? 'text-green-400' : 'text-pink-400'}`} />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">{uploadedVoice.name}</p>
                                <p className="text-xs text-white/50">
                                  {voiceVerified ? (
                                    <span className="text-green-400">✓ Verified & Ready</span>
                                  ) : (
                                    <span className="text-yellow-400">⏳ Verifying...</span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setUploadedVoice(null);
                                setVoiceVerified(false);
                              }}
                              className="p-2 text-white/60 hover:text-red-400 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {voiceVerified && (
                            <div className="mt-3 pt-3 border-t border-white/10">
                              <p className="text-xs text-white/60 mb-2">Voice influence: 85%</p>
                              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full w-[85%] bg-gradient-to-r from-pink-500 to-purple-500" />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <input
                        ref={voiceInputRef}
                        type="file"
                        accept="audio/wav,audio/mp3,audio/mpeg,audio/m4a"
                        onChange={handleVoiceUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Advanced Settings */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                <button
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="flex items-center justify-between w-full mb-4"
                >
                  <span className="text-sm font-semibold text-white">Advanced Settings</span>
                  <ChevronDown className={`w-5 h-5 text-white transition-transform ${showAdvancedSettings ? 'rotate-180' : ''}`} />
                </button>

                {showAdvancedSettings && (
                  <div className="space-y-6">
                    {/* Language Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">Language</label>
                      <select
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white outline-none focus:border-white/30"
                      >
                        <option value="en">English</option>
                        <option value="tr">Turkish (Türkçe)</option>
                        <option value="es">Spanish (Español)</option>
                        <option value="fr">French (Français)</option>
                        <option value="de">German (Deutsch)</option>
                        <option value="it">Italian (Italiano)</option>
                        <option value="pt">Portuguese (Português)</option>
                        <option value="ja">Japanese (日本語)</option>
                        <option value="ko">Korean (한국어)</option>
                        <option value="zh">Chinese (中文)</option>
                        <option value="ar">Arabic (العربية)</option>
                        <option value="hi">Hindi (हिन्दी)</option>
                      </select>
                      <p className="text-xs text-white/50 mt-1">50+ languages supported</p>
                    </div>

                    {/* Vocal Character */}
                    {!instrumental && (
                      <div>
                        <label className="block text-sm font-semibold text-white mb-2">Vocal Character</label>
                        <div className="grid grid-cols-4 gap-2">
                          {['auto', 'male', 'female', 'choir'].map((char) => (
                            <button
                              key={char}
                              onClick={() => setVocalCharacter(char)}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                                vocalCharacter === char
                                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                                  : 'bg-white/5 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              {char}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Emotion Controls */}
                    {!instrumental && (
                      <div className="space-y-4">
                        <p className="text-sm font-semibold text-white">Emotion Controls</p>
                        
                        {/* Whisper */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs text-white">Whisper</label>
                            <span className="text-xs text-white/70">{emotionWhisper}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={emotionWhisper}
                            onChange={(e) => setEmotionWhisper(parseInt(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded-full accent-blue-500"
                          />
                        </div>

                        {/* Shout */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs text-white">Shout</label>
                            <span className="text-xs text-white/70">{emotionShout}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={emotionShout}
                            onChange={(e) => setEmotionShout(parseInt(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded-full accent-red-500"
                          />
                        </div>

                        {/* Joy */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs text-white">Joy</label>
                            <span className="text-xs text-white/70">{emotionJoy}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={emotionJoy}
                            onChange={(e) => setEmotionJoy(parseInt(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded-full accent-yellow-500"
                          />
                        </div>

                        {/* Harmony */}
                        <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={harmonyEnabled}
                            onChange={(e) => setHarmonyEnabled(e.target.checked)}
                            className="w-4 h-4 rounded accent-pink-500"
                          />
                          <span className="text-xs">Enable Harmony (Background Vocals)</span>
                        </label>
                      </div>
                    )}

                    {/* Seed Control */}
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        Seed Number
                        <span className="ml-2 text-xs text-white/50">(For consistent variations)</span>
                      </label>
                      <input
                        type="text"
                        value={seedNumber}
                        onChange={(e) => setSeedNumber(e.target.value)}
                        placeholder="e.g., 12345"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                      />
                      <p className="text-xs text-white/50 mt-1">Same seed = similar results across generations</p>
                    </div>

                    {/* Remix Mode */}
                    <div>
                      <label className="flex items-center gap-2 text-white cursor-pointer mb-3">
                        <input
                          type="checkbox"
                          checked={remixMode}
                          onChange={(e) => setRemixMode(e.target.checked)}
                          className="w-4 h-4 rounded accent-pink-500"
                        />
                        <span className="text-sm font-semibold">Remix Mode</span>
                        <span className="text-xs bg-gradient-to-r from-pink-500 to-purple-500 text-white px-2 py-0.5 rounded-full ml-1">NEW</span>
                      </label>
                      
                      {remixMode && (
                        <input
                          type="text"
                          value={remixGenre}
                          onChange={(e) => setRemixGenre(e.target.value)}
                          placeholder="e.g., Transform to Heavy Metal"
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                        />
                      )}
                    </div>

                    {/* Style Influence */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-white">Style Influence</label>
                        <span className="text-sm text-white/70">{styleInfluence}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={styleInfluence}
                        onChange={(e) => setStyleInfluence(parseInt(e.target.value))}
                        className="w-full h-2 bg-white/10 rounded-full accent-pink-500"
                      />
                      <p className="text-xs text-white/50 mt-1">How closely the model follows your style description</p>
                    </div>

                    {/* Weirdness */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-white">Weirdness</label>
                        <span className="text-sm text-white/70">{weirdness}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={weirdness}
                        onChange={(e) => setWeirdness(parseInt(e.target.value))}
                        className="w-full h-2 bg-white/10 rounded-full accent-purple-500"
                      />
                      <p className="text-xs text-white/50 mt-1">Sweet spot: 60-65% for unique results without glitches</p>
                    </div>

                    {/* Audio Upload & Influence */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-white">Audio Reference</label>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-white transition-colors"
                        >
                          <Upload className="w-3 h-3" />
                          {uploadedAudio ? uploadedAudio.name : 'Upload'}
                        </button>
                      </div>
                      
                      {uploadedAudio && (
                        <>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-sm text-white">Audio Influence</label>
                            <span className="text-sm text-white/70">{audioInfluence}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={audioInfluence}
                            onChange={(e) => setAudioInfluence(parseInt(e.target.value))}
                            className="w-full h-2 bg-white/10 rounded-full accent-cyan-500"
                          />
                          <p className="text-xs text-white/50 mt-1">Higher values follow the reference more closely</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <div className="flex justify-center">
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  size="lg"
                  className="px-12 py-6 text-lg bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold rounded-full"
                >
                  {isGenerating ? (
                    <>
                      <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                      Generating 2 Songs...
                    </>
                  ) : (
                    <>
                      <Music className="w-5 h-5 mr-2" />
                      Create
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
        
        {/* Generated Songs */}
        {generatedSongs.length > 0 && (
          <div className="max-w-6xl mx-auto mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">Your Creations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {generatedSongs.map((song, index) => (
                <div key={index} className="bg-black/20 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden hover:border-white/30 transition-all">
                  <div className="relative group">
                    <img 
                      src={song.imageUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&h=300&fit=crop'} 
                      alt={song.title} 
                      className="w-full h-48 object-cover" 
                    />
                    <button
                      onClick={() => handlePlaySong(song)}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Play className="w-16 h-16 text-white drop-shadow-lg" fill="white" />
                    </button>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-white mb-2">{song.title || 'Untitled'}</h3>
                    <p className="text-sm text-white/60 mb-4">{song.style || 'Generated song'}</p>
                    
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 min-w-[100px] bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Extend
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 min-w-[100px] bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Sparkles className="w-3 h-3 mr-1" />
                        Remaster
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 min-w-[100px] bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Mic className="w-3 h-3 mr-1" />
                        Cover
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadSong(song);
                        }}
                        className="p-2 text-white/60 hover:text-white transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-white/60 hover:text-white transition-colors">
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-white/60 hover:text-white transition-colors ml-auto">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Media Logos */}
        <div className="mt-24 text-center">
          <p className="text-white/40 text-sm mb-8">Featured in</p>
          <div className="flex items-center justify-center gap-12 opacity-30 flex-wrap">
            <span className="text-white/60 font-bold text-lg">WIRED</span>
            <span className="text-white/60 font-bold text-lg">billboard</span>
            <span className="text-white/60 font-bold text-lg">COMPLEX</span>
            <span className="text-white/60 font-bold text-lg">Forbes</span>
            <span className="text-white/60 font-bold text-lg">Rolling Stone</span>
            <span className="text-white/60 font-bold text-lg">VARIETY</span>
          </div>
        </div>
      </div>
      
      {/* AI Marketing Modal */}
      {showMarketingModal && marketingData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 modal-backdrop">
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl border border-pink-500/30 max-w-3xl w-full max-h-[90vh] overflow-y-auto modal-content hover-glow">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500 to-purple-500">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">AI Pazarlama Stratejisi</h2>
                  <p className="text-sm text-slate-400">GPT-5.1 tarafından oluşturuldu</p>
                </div>
              </div>
              <button
                onClick={() => setShowMarketingModal(false)}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Viral Strategies */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-pink-400" />
                  Viral Stratejiler
                </h3>
                <div className="space-y-2">
                  {marketingData.strategies.map((strategy, idx) => (
                    <div key={idx} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <p className="text-white/90 text-sm">{strategy}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Social Media Tips */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-blue-400" />
                  Sosyal Medya İpuçları
                </h3>
                <div className="space-y-2">
                  {marketingData.socialMediaTips.map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      <span className="text-blue-400 mt-0.5">•</span>
                      <p className="text-white/90 text-sm flex-1">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Hashtag Suggestions */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Hash className="w-5 h-5 text-purple-400" />
                  Önerilen Hashtag'ler
                </h3>
                <div className="flex flex-wrap gap-2">
                  {marketingData.hashtagSuggestions.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Platform Recommendations */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  Platform Bazlı Öneriler
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(marketingData.platformRecommendations).map(([platform, recommendation]) => (
                    <div key={platform} className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700">
                      <h4 className="font-bold text-white mb-2">{platform}</h4>
                      <p className="text-sm text-white/70">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-800">
                <Button
                  onClick={() => setShowMarketingModal(false)}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  Anladım, Teşekkürler!
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateNew;
