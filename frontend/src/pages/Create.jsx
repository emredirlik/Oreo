import React, { useState } from 'react';
import { Sparkles, Music, Mic, Settings2, ChevronDown, Wand2, Upload, X, User, FileAudio } from 'lucide-react';
import { mockPersonas, mockStyles } from '../mockData';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Textarea } from '../components/ui/textarea';
import { toast } from '../hooks/use-toast';

const Create = () => {
  const [mode, setMode] = useState('simple');
  const [prompt, setPrompt] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [style, setStyle] = useState('');
  const [isInstrumental, setIsInstrumental] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // v5.5 features
  const [vocalCloneFile, setVocalCloneFile] = useState(null);
  const [referenceAudio, setReferenceAudio] = useState(null);
  const [useVocalClone, setUseVocalClone] = useState(false);
  const [useReferenceAudio, setUseReferenceAudio] = useState(false);

  const handleVocalCloneUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVocalCloneFile(file);
      setUseVocalClone(true);
      toast({
        title: 'Voice Uploaded',
        description: `${file.name} - Ready for vocal cloning`,
      });
    }
  };

  const handleReferenceAudioUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReferenceAudio(file);
      setUseReferenceAudio(true);
      toast({
        title: 'Reference Audio Uploaded',
        description: `${file.name} - Will use as style reference`,
      });
    }
  };

  const handleGenerate = async () => {
    if (mode === 'simple' && !prompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please enter a description for your song',
        variant: 'destructive'
      });
      return;
    }

    if (mode === 'custom' && !lyrics.trim() && !isInstrumental) {
      toast({
        title: 'Lyrics Required',
        description: 'Please enter lyrics or enable instrumental mode',
        variant: 'destructive'
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const { songsAPI } = await import('../services/api');
      
      const songData = {
        mode,
        prompt: mode === 'simple' ? prompt : null,
        lyrics: mode === 'custom' && !isInstrumental ? lyrics : null,
        style,
        instrumental: isInstrumental,
        persona: selectedPersona,
        title: null
      };

      const response = await songsAPI.generate(songData);
      
      toast({
        title: 'Song Generation Started! 🎵',
        description: response.message || 'Your song is being generated. This may take 30-60 seconds.',
      });

      // Poll for status
      const pollStatus = setInterval(async () => {
        try {
          const statusResponse = await songsAPI.getStatus(response.id);
          
          if (statusResponse.status === 'completed') {
            clearInterval(pollStatus);
            setIsGenerating(false);
            toast({
              title: 'Song Ready! ✅',
              description: 'Your song has been generated successfully. Check your Library!',
            });
            // Clear form
            setPrompt('');
            setLyrics('');
            setStyle('');
          } else if (statusResponse.status === 'failed') {
            clearInterval(pollStatus);
            setIsGenerating(false);
            toast({
              title: 'Generation Failed',
              description: 'Sorry, something went wrong. Please try again.',
              variant: 'destructive'
            });
          }
        } catch (error) {
          console.error('Error polling status:', error);
        }
      }, 5000);

      // Stop polling after 2 minutes
      setTimeout(() => {
        clearInterval(pollStatus);
        if (isGenerating) {
          setIsGenerating(false);
        }
      }, 120000);

    } catch (error) {
      setIsGenerating(false);
      console.error('Error generating song:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to generate song. Please try again.',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="text-sm text-slate-300">AI Music Studio</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4">
              Create Your
              <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent"> Masterpiece</span>
            </h1>
            <p className="text-lg text-slate-400">Choose your creation mode and let AI bring your music to life</p>
          </div>

          {/* Mode Selector */}
          <Tabs value={mode} onValueChange={setMode} className="mb-8">
            <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 p-1">
              <TabsTrigger value="simple" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-orange-500">
                <Wand2 className="w-4 h-4 mr-2" />
                Simple Mode
              </TabsTrigger>
              <TabsTrigger value="custom" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-orange-500">
                <Settings2 className="w-4 h-4 mr-2" />
                Custom Mode
              </TabsTrigger>
            </TabsList>

            {/* Simple Mode */}
            <TabsContent value="simple" className="mt-8">
              <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
                <label className="block text-white font-semibold mb-3">
                  Describe your song
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A upbeat pop song about summer adventures with catchy chorus and energetic vibes..."
                  className="min-h-[150px] bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 text-lg"
                />
                <div className="flex items-center justify-between mt-6">
                  <p className="text-sm text-slate-400">
                    AI will generate lyrics, music, and vocals based on your description
                  </p>
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-8 py-6 bg-gradient-to-r from-pink-500 to-orange-500 hover:scale-105 transition-transform text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Music className="w-5 h-5 mr-2" />
                        Generate Song
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Custom Mode */}
            <TabsContent value="custom" className="mt-8">
              <div className="space-y-6">
                {/* v5.5 Advanced Features */}
                <div className="bg-gradient-to-r from-pink-500/10 to-orange-500/10 border border-pink-500/30 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-pink-400" />
                    <h3 className="text-white font-semibold">Suno v5.5 Features</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* Vocal Clone */}
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <div className="flex items-center gap-2 mb-3">
                        <User className="w-4 h-4 text-pink-400" />
                        <h4 className="text-sm font-semibold text-white">Vocal Clone</h4>
                      </div>
                      <p className="text-xs text-slate-400 mb-3">Upload your voice sample to clone vocals</p>
                      
                      {vocalCloneFile ? (
                        <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2">
                          <div className="flex items-center gap-2">
                            <FileAudio className="w-4 h-4 text-pink-400" />
                            <span className="text-xs text-slate-300 truncate">{vocalCloneFile.name}</span>
                          </div>
                          <button
                            onClick={() => { setVocalCloneFile(null); setUseVocalClone(false); }}
                            className="text-slate-400 hover:text-red-400"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="block">
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={handleVocalCloneUpload}
                            className="hidden"
                          />
                          <div className="border-2 border-dashed border-slate-600 rounded-lg p-4 text-center cursor-pointer hover:border-pink-500 transition-colors">
                            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                            <span className="text-xs text-slate-400">Click to upload voice</span>
                          </div>
                        </label>
                      )}
                    </div>

                    {/* Reference Audio */}
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                      <div className="flex items-center gap-2 mb-3">
                        <Music className="w-4 h-4 text-orange-400" />
                        <h4 className="text-sm font-semibold text-white">Reference Audio</h4>
                      </div>
                      <p className="text-xs text-slate-400 mb-3">Upload reference for style matching</p>
                      
                      {referenceAudio ? (
                        <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2">
                          <div className="flex items-center gap-2">
                            <FileAudio className="w-4 h-4 text-orange-400" />
                            <span className="text-xs text-slate-300 truncate">{referenceAudio.name}</span>
                          </div>
                          <button
                            onClick={() => { setReferenceAudio(null); setUseReferenceAudio(false); }}
                            className="text-slate-400 hover:text-red-400"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="block">
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={handleReferenceAudioUpload}
                            className="hidden"
                          />
                          <div className="border-2 border-dashed border-slate-600 rounded-lg p-4 text-center cursor-pointer hover:border-orange-500 transition-colors">
                            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                            <span className="text-xs text-slate-400">Click to upload audio</span>
                          </div>
                        </label>
                      )}
                    </div>
                  </div>
                </div>
                {/* Lyrics */}
                <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-white font-semibold flex items-center gap-2">
                      <Mic className="w-5 h-5 text-pink-400" />
                      Lyrics
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInstrumental}
                        onChange={(e) => setIsInstrumental(e.target.checked)}
                        className="w-4 h-4 rounded accent-pink-500"
                      />
                      <span className="text-sm text-slate-400">Instrumental</span>
                    </label>
                  </div>
                  <Textarea
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    disabled={isInstrumental}
                    placeholder={isInstrumental ? "Instrumental mode - no lyrics needed" : "[Verse 1]\nYour lyrics here...\n\n[Chorus]\nChorus lyrics..."}
                    className="min-h-[200px] bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                  />
                </div>

                {/* Style */}
                <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
                  <label className="text-white font-semibold mb-3 block flex items-center gap-2">
                    <Music className="w-5 h-5 text-orange-400" />
                    Style of Music
                  </label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="Pop, Electronic, Upbeat, Catchy"
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
                  />
                  <div className="flex flex-wrap gap-2 mt-4">
                    {mockStyles.slice(0, 12).map((s) => (
                      <button
                        key={s}
                        onClick={() => setStyle(prev => prev ? `${prev}, ${s}` : s)}
                        className="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600 text-slate-300 text-sm rounded-lg transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Persona */}
                <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
                  <label className="text-white font-semibold mb-3 block">Voice Persona (Optional)</label>
                  <div className="grid grid-cols-2 gap-4">
                    {mockPersonas.map((persona) => (
                      <button
                        key={persona.id}
                        onClick={() => setSelectedPersona(persona.id)}
                        className={`p-4 rounded-xl text-left transition-all ${
                          selectedPersona === persona.id
                            ? 'bg-gradient-to-r from-pink-500/20 to-orange-500/20 border-2 border-pink-500'
                            : 'bg-slate-700/50 border-2 border-transparent hover:border-slate-600'
                        }`}
                      >
                        <h4 className="text-white font-medium mb-1">{persona.name}</h4>
                        <p className="text-sm text-slate-400">{persona.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <div className="flex justify-center">
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-12 py-6 bg-gradient-to-r from-pink-500 to-orange-500 hover:scale-105 transition-transform text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                        Generating Your Song...
                      </>
                    ) : (
                      <>
                        <Music className="w-5 h-5 mr-2" />
                        Generate Song
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Create;
