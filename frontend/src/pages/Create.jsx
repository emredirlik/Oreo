import React, { useState } from 'react';
import {
  Sparkles, Music, Mic, Settings2, Wand2, Upload, X, User, FileAudio,
  Sliders, Zap, Volume2, Play, Download, Copy, RefreshCw, Plus
} from 'lucide-react';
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
  const [excludeStyles, setExcludeStyles] = useState('');
  const [isInstrumental, setIsInstrumental] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // v5.5 Advanced Settings
  const [modelVersion, setModelVersion] = useState('v5.5');
  const [styleInfluence, setStyleInfluence] = useState(50);
  const [weirdness, setWeirdness] = useState(60);
  const [audioInfluence, setAudioInfluence] = useState(25);
  const [vocalGender, setVocalGender] = useState('auto');
  const [generateCount, setGenerateCount] = useState(2);
  
  // v5.5 features
  const [vocalCloneFile, setVocalCloneFile] = useState(null);
  const [referenceAudio, setReferenceAudio] = useState(null);
  const [useVocalClone, setUseVocalClone] = useState(false);
  const [useReferenceAudio, setUseReferenceAudio] = useState(false);

  const models = ['V2', 'V3', 'V3.5', 'V4', 'V5', 'V5.5'];
  const vocalGenders = [
    { id: 'auto', label: 'Auto' },
    { id: 'male', label: 'Male' },
    { id: 'female', label: 'Female' },
    { id: 'mixed', label: 'Mixed (Male & Female)' }
  ];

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
        excludeStyles,
        instrumental: isInstrumental,
        persona: selectedPersona,
        title: null,
        // v5.5 settings
        modelVersion,
        styleInfluence,
        weirdness,
        audioInfluence,
        vocalGender,
        generateCount
      };

      const response = await songsAPI.generate(songData);
      
      toast({
        title: `Generating ${generateCount} Songs! 🎵`,
        description: response.message || 'Your songs are being generated. This may take 30-60 seconds.',
      });

      // Poll for status
      const pollStatus = setInterval(async () => {
        try {
          const statusResponse = await songsAPI.getStatus(response.id);
          
          if (statusResponse.status === 'completed') {
            clearInterval(pollStatus);
            setIsGenerating(false);
            toast({
              title: 'Songs Ready! ✅',
              description: `${generateCount} versions generated successfully. Check your Library!`,
            });
            setPrompt('');
            setLyrics('');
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

  const generateLyrics = () => {
    setLyrics(`[Verse 1]
AI-generated placeholder lyrics
Waiting for your creativity
This is just an example
Of what could be

[Chorus]
Create your masterpiece today
With Suno's AI along the way
Music flowing through the night
Everything will be alright

[Verse 2]
Replace these words with your own
Let your imagination be shown
Every song tells a story
Share your musical glory

[Chorus]
Create your masterpiece today
With Suno's AI along the way
Music flowing through the night
Everything will be alright`);
    toast({
      title: 'Lyrics Generated',
      description: 'AI placeholder lyrics added. Edit to make them yours!',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="text-sm text-slate-300">Suno v5.5 - AI Music Studio</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4">
              Create Your
              <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent"> Masterpiece</span>
            </h1>
            <p className="text-lg text-slate-400">Professional AI music generation with advanced controls</p>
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
                  placeholder="An upbeat pop song about summer adventures with catchy chorus and energetic vibes..."
                  className="min-h-[150px] bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 text-lg mb-6"
                />

                {/* Model Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-white mb-2">AI Model</label>
                  <div className="flex gap-2">
                    {models.map((model) => (
                      <button
                        key={model}
                        onClick={() => setModelVersion(model.toLowerCase())}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          modelVersion === model.toLowerCase()
                            ? 'bg-gradient-to-r from-pink-500 to-orange-500 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Count */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-white mb-2">
                    Generate {generateCount} versions
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    value={generateCount}
                    onChange={(e) => setGenerateCount(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>1 song</span>
                    <span>4 songs</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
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
              <div className="grid grid-cols-3 gap-6">
                {/* Left Column - Main Controls */}
                <div className="col-span-2 space-y-6">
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
                        <p className="text-xs text-slate-400 mb-3">Upload your voice sample</p>
                        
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
                              <span className="text-xs text-slate-400">Click to upload</span>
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
                        <p className="text-xs text-slate-400 mb-3">Style matching reference</p>
                        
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
                              <span className="text-xs text-slate-400">Click to upload</span>
                            </div>
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Lyrics */}
                  <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-white font-semibold flex items-center gap-2">
                        <Mic className="w-5 h-5 text-pink-400" />
                        Lyrics
                      </label>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={generateLyrics}
                          variant="outline"
                          size="sm"
                          className="gap-2"
                        >
                          <Wand2 className="w-4 h-4" />
                          AI Generate
                        </Button>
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
                    </div>
                    <Textarea
                      value={lyrics}
                      onChange={(e) => setLyrics(e.target.value)}
                      disabled={isInstrumental}
                      placeholder={isInstrumental ? "Instrumental mode - no lyrics needed" : "[Verse 1]\nYour lyrics here...\n\n[Chorus]\nChorus lyrics..."}
                      className="min-h-[200px] bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500 font-mono text-sm"
                    />
                  </div>

                  {/* Style & Exclude */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                      <label className="text-white font-semibold mb-3 block flex items-center gap-2">
                        <Music className="w-5 h-5 text-orange-400" />
                        Style of Music
                      </label>
                      <input
                        type="text"
                        value={style}
                        onChange={(e) => setStyle(e.target.value)}
                        placeholder="Pop, Electronic, Upbeat, Catchy"
                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 mb-3"
                      />
                      <div className="flex flex-wrap gap-2">
                        {mockStyles.slice(0, 8).map((s) => (
                          <button
                            key={s}
                            onClick={() => setStyle(prev => prev ? `${prev}, ${s}` : s)}
                            className="px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600 text-slate-300 text-xs rounded-lg transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                      <label className="text-white font-semibold mb-3 block flex items-center gap-2">
                        <X className="w-5 h-5 text-red-400" />
                        Exclude Styles
                      </label>
                      <input
                        type="text"
                        value={excludeStyles}
                        onChange={(e) => setExcludeStyles(e.target.value)}
                        placeholder="Heavy metal, Screaming, etc."
                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500"
                      />
                      <p className="text-xs text-slate-400 mt-2">Negative prompting - avoid these styles</p>
                    </div>
                  </div>
                </div>

                {/* Right Column - Advanced Settings */}
                <div className="space-y-6">
                  {/* Model Version */}
                  <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                    <label className="text-white font-semibold mb-3 block">AI Model</label>
                    <select
                      value={modelVersion}
                      onChange={(e) => setModelVersion(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
                    >
                      {models.map(model => (
                        <option key={model} value={model.toLowerCase()}>{model}</option>
                      ))}
                    </select>
                  </div>

                  {/* Sliders */}
                  <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 space-y-4">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-pink-400" />
                      Advanced Controls
                    </h3>

                    {/* Style Influence */}
                    <div>
                      <div className="flex justify-between text-sm text-white mb-2">
                        <span>Style Influence</span>
                        <span className="text-pink-400">{styleInfluence}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={styleInfluence}
                        onChange={(e) => setStyleInfluence(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        {styleInfluence < 30 ? 'Loose interpretation' : styleInfluence > 70 ? 'Strict genre adherence' : 'Balanced'}
                      </p>
                    </div>

                    {/* Weirdness */}
                    <div>
                      <div className="flex justify-between text-sm text-white mb-2">
                        <span>Weirdness</span>
                        <span className="text-orange-400">{weirdness}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={weirdness}
                        onChange={(e) => setWeirdness(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        {weirdness < 40 ? 'Conventional' : weirdness > 80 ? 'Very experimental' : 'Optimal (60-65%)'}
                      </p>
                    </div>

                    {/* Audio Influence */}
                    {referenceAudio && (
                      <div>
                        <div className="flex justify-between text-sm text-white mb-2">
                          <span>Audio Influence</span>
                          <span className="text-cyan-400">{audioInfluence}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={audioInfluence}
                          onChange={(e) => setAudioInfluence(parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-700 rounded-lg"
                        />
                        <p className="text-xs text-slate-400 mt-1">Reference audio adherence</p>
                      </div>
                    )}
                  </div>

                  {/* Vocal Gender */}
                  <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                    <label className="text-white font-semibold mb-3 block">Vocal Gender</label>
                    <div className="space-y-2">
                      {vocalGenders.map((gender) => (
                        <button
                          key={gender.id}
                          onClick={() => setVocalGender(gender.id)}
                          className={`w-full px-4 py-2 rounded-lg text-sm transition-all ${
                            vocalGender === gender.id
                              ? 'bg-gradient-to-r from-pink-500 to-orange-500 text-white'
                              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          {gender.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generate Count */}
                  <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                    <label className="text-white font-semibold mb-3 block">
                      Versions: {generateCount}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      value={generateCount}
                      onChange={(e) => setGenerateCount(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg"
                    />
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full py-6 bg-gradient-to-r from-pink-500 to-orange-500 hover:scale-105 transition-transform text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Music className="w-5 h-5 mr-2" />
                        Generate {generateCount} Song{generateCount > 1 ? 's' : ''}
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
