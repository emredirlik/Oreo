import React, { useState } from 'react';
import {
  Sparkles, Wand2, Music2, Mic2, Settings, TrendingUp, Download,
  Upload, Zap, Volume2, Sliders, Filter, RefreshCw, CheckCircle2,
  Loader2, Play, X, FileAudio, Disc3, Radio
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card } from '../components/ui/card';
import { toast } from '../hooks/use-toast';

const AITools = () => {
  const [selectedTool, setSelectedTool] = useState('mastering');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const aiTools = [
    {
      id: 'mastering',
      name: 'AI Mastering',
      icon: Sparkles,
      description: 'Professional mastering with AI',
      color: 'from-pink-500 to-rose-500',
      features: ['Loudness optimization', 'EQ balancing', 'Stereo enhancement', 'Limiting']
    },
    {
      id: 'mixing',
      name: 'AI Mixing',
      icon: Sliders,
      description: 'Automatic track mixing',
      color: 'from-purple-500 to-indigo-500',
      features: ['Level balancing', 'Panning', 'EQ adjustment', 'Compression']
    },
    {
      id: 'stem-separation',
      name: 'Stem Separation',
      icon: Disc3,
      description: 'Extract vocals, drums, bass, other',
      color: 'from-orange-500 to-amber-500',
      features: ['Vocals isolation', 'Drum extraction', 'Bass separation', '4-stem export']
    },
    {
      id: 'cover-generator',
      name: 'AI Cover',
      icon: Music2,
      description: 'Generate covers with different voices',
      color: 'from-cyan-500 to-blue-500',
      features: ['Voice conversion', 'Style transfer', 'Pitch matching', 'Timing sync']
    },
    {
      id: 'voice-changer',
      name: 'Voice Changer',
      icon: Mic2,
      description: 'Transform voice to different styles',
      color: 'from-green-500 to-emerald-500',
      features: ['Gender swap', 'Age modification', 'Accent change', 'Celebrity voices']
    },
    {
      id: 'lyrics-generator',
      name: 'Lyrics Generator',
      icon: FileAudio,
      description: 'AI-powered lyrics creation',
      color: 'from-yellow-500 to-orange-500',
      features: ['Theme-based', 'Rhyme schemes', 'Multiple languages', 'Genre-specific']
    },
    {
      id: 'enhancement',
      name: 'Audio Enhancement',
      icon: Zap,
      description: 'Improve audio quality',
      color: 'from-red-500 to-pink-500',
      features: ['Noise reduction', 'Clarity boost', 'Bass enhancement', 'Vocal clarity']
    },
    {
      id: 'pitch-correction',
      name: 'Pitch Correction',
      icon: Radio,
      description: 'Auto-tune and pitch correction',
      color: 'from-violet-500 to-purple-500',
      features: ['Auto-tune', 'Pitch shift', 'Formant correction', 'Natural sound']
    }
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setResult(null);
      toast({
        title: 'File Uploaded',
        description: `${file.name} ready for processing`
      });
    }
  };

  const handleProcess = () => {
    if (!uploadedFile) {
      toast({
        title: 'No file selected',
        description: 'Please upload an audio file first',
        variant: 'destructive'
      });
      return;
    }

    setProcessing(true);
    
    // Simulate AI processing
    setTimeout(() => {
      setProcessing(false);
      setResult({
        originalFile: uploadedFile.name,
        processedFile: `${selectedTool}_${uploadedFile.name}`,
        improvements: [
          'Loudness increased by 3dB',
          'Frequency balance optimized',
          'Stereo width enhanced',
          'Dynamic range improved'
        ]
      });
      toast({
        title: 'Processing Complete!',
        description: 'Your audio has been enhanced',
      });
    }, 3000);
  };

  const selectedToolData = aiTools.find(t => t.id === selectedTool);
  const SelectedIcon = selectedToolData?.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-sm text-slate-300">AI-Powered Tools</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Professional
            <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent"> AI Tools</span>
          </h1>
          <p className="text-lg text-slate-400">Transform your audio with cutting-edge AI technology</p>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-4 mb-8">
            {aiTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className={`group p-6 rounded-2xl text-left transition-all duration-300 ${
                    selectedTool === tool.id
                      ? `bg-gradient-to-br ${tool.color} border-2 border-white/20`
                      : 'bg-slate-800/50 border-2 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <Icon className={`w-8 h-8 mb-3 ${
                    selectedTool === tool.id ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`} />
                  <h3 className={`text-lg font-semibold mb-2 ${
                    selectedTool === tool.id ? 'text-white' : 'text-slate-200'
                  }`}>
                    {tool.name}
                  </h3>
                  <p className={`text-sm ${
                    selectedTool === tool.id ? 'text-white/80' : 'text-slate-400'
                  }`}>
                    {tool.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Processing Area */}
          <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
            <div className="grid grid-cols-2 gap-8">
              {/* Left - Upload & Settings */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${selectedToolData?.color} flex items-center justify-center`}>
                    <SelectedIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedToolData?.name}</h2>
                    <p className="text-sm text-slate-400">{selectedToolData?.description}</p>
                  </div>
                </div>

                {/* Features */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-white mb-3">Features:</h3>
                  <div className="space-y-2">
                    {selectedToolData?.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-pink-400" />
                        <span className="text-sm text-slate-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-white mb-3">Upload Audio File</label>
                  {uploadedFile ? (
                    <div className="flex items-center justify-between bg-slate-900 rounded-xl p-4 border border-slate-700">
                      <div className="flex items-center gap-3">
                        <FileAudio className="w-8 h-8 text-pink-400" />
                        <div>
                          <p className="text-sm font-medium text-white">{uploadedFile.name}</p>
                          <p className="text-xs text-slate-400">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setUploadedFile(null)}
                        className="text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <label className="block">
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-pink-500 transition-colors">
                        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <p className="text-white font-medium mb-1">Click to upload</p>
                        <p className="text-sm text-slate-400">MP3, WAV, FLAC, or M4A</p>
                      </div>
                    </label>
                  )}
                </div>

                {/* Process Button */}
                <Button
                  onClick={handleProcess}
                  disabled={!uploadedFile || processing}
                  className="w-full py-6 bg-gradient-to-r from-pink-500 to-orange-500 hover:scale-105 transition-transform text-lg"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-5 h-5 mr-2" />
                      Process with AI
                    </>
                  )}
                </Button>
              </div>

              {/* Right - Results */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Results</h3>
                {result ? (
                  <div className="space-y-4">
                    <div className="bg-slate-900 rounded-xl p-6 border border-slate-700">
                      <div className="flex items-center gap-3 mb-4">
                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                        <div>
                          <p className="text-white font-semibold">Processing Complete!</p>
                          <p className="text-sm text-slate-400">Your audio has been enhanced</p>
                        </div>
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Original:</span>
                          <span className="text-white">{result.originalFile}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Processed:</span>
                          <span className="text-white">{result.processedFile}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-800 pt-4 mb-4">
                        <p className="text-sm font-semibold text-white mb-2">Improvements:</p>
                        <ul className="space-y-1">
                          {result.improvements.map((improvement, index) => (
                            <li key={index} className="text-sm text-slate-300 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                              {improvement}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button className="w-full gap-2 bg-gradient-to-r from-green-500 to-emerald-500">
                        <Download className="w-4 h-4" />
                        Download Processed Audio
                      </Button>
                    </div>

                    {/* Audio Preview */}
                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-white">Preview</span>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <Play className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="h-16 bg-slate-800 rounded-lg flex items-center justify-around px-2">
                        {Array.from({ length: 50 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-1 bg-gradient-to-t from-pink-500 to-orange-500 rounded-full"
                            style={{ height: `${30 + Math.random() * 50}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center py-12">
                      <Settings className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400 mb-2">No results yet</p>
                      <p className="text-sm text-slate-500">Upload a file and process it to see results</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AITools;
