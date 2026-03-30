import React, { useState, useRef } from 'react';
import { Sparkles, Music, Plus, Upload, Mic, X, Play, Download, Share2, MoreVertical, Copy, Scissors, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from '../hooks/use-toast';
import { songsAPI } from '../services/api';

const CreateNew = () => {
  const [prompt, setPrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSongs, setGeneratedSongs] = useState([]);
  
  // Advanced settings
  const [lyrics, setLyrics] = useState('');
  const [style, setStyle] = useState('');
  const [instrumental, setInstrumental] = useState(false);
  const [modelVersion, setModelVersion] = useState('v5.5');
  const [customTitle, setCustomTitle] = useState('');
  
  const handleGenerate = async () => {
    if (!prompt.trim() && !showAdvanced) {
      toast({
        title: 'Enter a prompt',
        description: 'Describe the song you want to create',
        variant: 'destructive'
      });
      return;
    }
    
    setIsGenerating(true);
    
    try {
      const songData = {
        mode: showAdvanced ? 'custom' : 'simple',
        prompt: showAdvanced ? null : prompt,
        lyrics: showAdvanced && !instrumental ? lyrics : null,
        style: showAdvanced ? style : prompt,
        instrumental,
        title: customTitle,
        modelVersion,
        styleInfluence: 50,
        weirdness: 60,
        generateCount: 2
      };
      
      const response = await songsAPI.generate(songData);
      
      toast({
        title: '🎵 Generating 2 versions',
        description: 'Your songs will be ready in 30-60 seconds'
      });
      
      // Poll for completion
      const pollInterval = setInterval(async () => {
        try {
          const status = await songsAPI.getStatus(response.id);
          
          if (status.status === 'completed') {
            clearInterval(pollInterval);
            setIsGenerating(false);
            
            // Add to generated songs
            setGeneratedSongs(prev => [status, ...prev]);
            
            toast({
              title: '✅ Songs ready!',
              description: 'Your creations are complete'
            });
          } else if (status.status === 'failed') {
            clearInterval(pollInterval);
            setIsGenerating(false);
            toast({
              title: 'Generation failed',
              description: 'Please try again',
              variant: 'destructive'
            });
          }
        } catch (error) {
          console.error('Poll error:', error);
        }
      }, 5000);
      
      // Timeout after 2 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        setIsGenerating(false);
      }, 120000);
      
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
  
  const handleExtend = (songId) => {
    toast({ title: '🎵 Extend', description: 'Extending song...' });
    // TODO: Implement extend API
  };
  
  const handleRemaster = (songId) => {
    toast({ title: '✨ Remaster', description: 'Remastering audio...' });
    // TODO: Implement remaster API
  };
  
  const handleCover = (songId) => {
    toast({ title: '🎤 Cover', description: 'Creating cover version...' });
    // TODO: Implement cover API
  };
  
  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #8B4513 0%, #800020 25%, #4B0082 50%, #191970 75%, #000000 100%)'
    }}>
      <div className="max-w-7xl mx-auto px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>
            Make any song you
            <br />
            can imagine
          </h1>
          <p className="text-xl text-white/80 mb-12">
            Start with a simple prompt or dive into our pro editing tools,
            <br />
            your next track is just a step away
          </p>
          
          {/* Main Input */}
          <div className="max-w-3xl mx-auto relative">
            <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Chat to make music"
                className="w-full bg-transparent text-white text-lg placeholder:text-white/40 outline-none mb-4"
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleGenerate()}
              />
              
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 px-4 py-2 text-white/70 hover:text-white transition-colors"
                >
                  {showAdvanced ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span className="text-sm">Advanced</span>
                </button>
                
                <div className="flex items-center gap-3">
                  <button className="p-2 text-white/70 hover:text-white transition-colors">
                    <Upload className="w-5 h-5" />
                  </button>
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-6 py-3 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white font-semibold rounded-full"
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
            
            {/* Advanced Panel */}
            {showAdvanced && (
              <div className="mt-4 bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/70 mb-2">Title (optional)</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Song title"
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-white/70 mb-2">Model</label>
                    <select
                      value={modelVersion}
                      onChange={(e) => setModelVersion(e.target.value)}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white outline-none focus:border-white/30"
                    >
                      <option value="v5.5">V5.5 (Latest)</option>
                      <option value="v5">V5</option>
                      <option value="v4">V4</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-white/70 mb-2">Lyrics</label>
                  <Textarea
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    placeholder="[Verse]\nYour lyrics here...\n\n[Chorus]\nChorus lyrics..."
                    className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-white/70 mb-2">Style</label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="Pop, Upbeat, Electronic"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 outline-none focus:border-white/30"
                  />
                </div>
                
                <label className="flex items-center gap-2 text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={instrumental}
                    onChange={(e) => setInstrumental(e.target.checked)}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <span className="text-sm">Instrumental (no vocals)</span>
                </label>
              </div>
            )}
          </div>
        </div>
        
        {/* Generated Songs */}
        {generatedSongs.length > 0 && (
          <div className="max-w-6xl mx-auto mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">Your Creations</h2>
            <div className="grid grid-cols-2 gap-6">
              {generatedSongs.map((song, index) => (
                <div key={index} className="bg-black/20 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden hover:border-white/30 transition-all">
                  <div className="relative">
                    <img src={song.imageUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&h=300&fit=crop'} alt={song.title} className="w-full h-48 object-cover" />
                    <button className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                      <Play className="w-16 h-16 text-white" fill="white" />
                    </button>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-white mb-2">{song.title || 'Untitled'}</h3>
                    <p className="text-sm text-white/60 mb-4">{song.style || 'Generated song'}</p>
                    
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleExtend(song.id)}
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Extend
                      </Button>
                      <Button
                        onClick={() => handleRemaster(song.id)}
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Sparkles className="w-3 h-3 mr-1" />
                        Remaster
                      </Button>
                      <Button
                        onClick={() => handleCover(song.id)}
                        size="sm"
                        variant="outline"
                        className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10"
                      >
                        <Mic className="w-3 h-3 mr-1" />
                        Cover
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3">
                      <button className="p-2 text-white/60 hover:text-white transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-white/60 hover:text-white transition-colors">
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-white/60 hover:text-white transition-colors">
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
          <div className="flex items-center justify-center gap-12 opacity-30">
            <span className="text-white/60 font-bold text-lg">WIRED</span>
            <span className="text-white/60 font-bold text-lg">billboard</span>
            <span className="text-white/60 font-bold text-lg">COMPLEX</span>
            <span className="text-white/60 font-bold text-lg">Forbes</span>
            <span className="text-white/60 font-bold text-lg">Rolling Stone</span>
            <span className="text-white/60 font-bold text-lg">VARIETY</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateNew;