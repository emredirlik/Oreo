import React, { useState } from 'react';
import {
  Play, Pause, Square, SkipBack, SkipForward, Mic, Volume2, VolumeX,
  Scissors, Upload, Download, Plus, Trash2, Copy, Sparkles, Music2, Layers,
  Settings, Sliders, Waves, Zap, Radio, Filter, Repeat, Shuffle,
  Save, FolderOpen, Undo, Redo, Maximize2, Minimize2, Grid3x3, ChevronDown
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const Studio = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [zoom, setZoom] = useState(1);
  const [selectedTrack, setSelectedTrack] = useState(1);
  const [showMixer, setShowMixer] = useState(false);
  const [showEffects, setShowEffects] = useState(true);

  // Available effects/plugins
  const effectsLibrary = [
    { id: 'eq', name: 'EQ', category: 'Dynamics', icon: Sliders },
    { id: 'compressor', name: 'Compressor', category: 'Dynamics', icon: Waves },
    { id: 'reverb', name: 'Reverb', category: 'Space', icon: Radio },
    { id: 'delay', name: 'Delay', category: 'Space', icon: Repeat },
    { id: 'distortion', name: 'Distortion', category: 'Color', icon: Zap },
    { id: 'filter', name: 'Filter', category: 'Modulation', icon: Filter },
    { id: 'chorus', name: 'Chorus', category: 'Modulation', icon: Shuffle },
  ];

  const [tracks, setTracks] = useState([
    {
      id: 1,
      name: 'Vocals',
      color: 'from-pink-500 to-rose-500',
      muted: false,
      solo: false,
      armed: false,
      volume: 80,
      pan: 0,
      effects: [
        { id: 'eq', name: 'EQ', enabled: true, params: { low: 0, mid: 2, high: 1 } },
        { id: 'reverb', name: 'Reverb', enabled: true, params: { mix: 25, size: 50 } }
      ],
      waveform: true,
      regions: [
        { start: 0, duration: 60, color: 'bg-pink-500/30' },
        { start: 80, duration: 40, color: 'bg-pink-500/30' }
      ]
    },
    {
      id: 2,
      name: 'Drums',
      color: 'from-orange-500 to-amber-500',
      muted: false,
      solo: false,
      armed: false,
      volume: 75,
      pan: 0,
      effects: [
        { id: 'compressor', name: 'Compressor', enabled: true, params: { threshold: -20, ratio: 4 } }
      ],
      waveform: true,
      regions: [
        { start: 0, duration: 120, color: 'bg-orange-500/30' }
      ]
    },
    {
      id: 3,
      name: 'Bass',
      color: 'from-purple-500 to-indigo-500',
      muted: false,
      solo: false,
      armed: false,
      volume: 70,
      pan: -20,
      effects: [
        { id: 'eq', name: 'EQ', enabled: true, params: { low: 3, mid: 0, high: -2 } },
        { id: 'distortion', name: 'Distortion', enabled: false, params: { drive: 30 } }
      ],
      waveform: true,
      regions: [
        { start: 20, duration: 100, color: 'bg-purple-500/30' }
      ]
    },
    {
      id: 4,
      name: 'Synth',
      color: 'from-cyan-500 to-blue-500',
      muted: false,
      solo: false,
      armed: false,
      volume: 65,
      pan: 20,
      effects: [
        { id: 'filter', name: 'Filter', enabled: true, params: { cutoff: 2000, resonance: 40 } },
        { id: 'delay', name: 'Delay', enabled: true, params: { time: 250, feedback: 30 } }
      ],
      waveform: true,
      regions: [
        { start: 40, duration: 80, color: 'bg-cyan-500/30' }
      ]
    }
  ]);

  const toggleMute = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, muted: !t.muted } : t));
  };

  const toggleSolo = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, solo: !t.solo } : t));
  };

  const toggleArm = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, armed: !t.armed } : t));
  };

  const updateVolume = (trackId, volume) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, volume } : t));
  };

  const updatePan = (trackId, pan) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, pan } : t));
  };

  const addEffect = (trackId, effect) => {
    setTracks(tracks.map(t => {
      if (t.id === trackId) {
        return {
          ...t,
          effects: [...t.effects, { ...effect, enabled: true, params: {} }]
        };
      }
      return t;
    }));
  };

  const removeEffect = (trackId, effectId) => {
    setTracks(tracks.map(t => {
      if (t.id === trackId) {
        return {
          ...t,
          effects: t.effects.filter(e => e.id !== effectId)
        };
      }
      return t;
    }));
  };

  const toggleEffect = (trackId, effectId) => {
    setTracks(tracks.map(t => {
      if (t.id === trackId) {
        return {
          ...t,
          effects: t.effects.map(e => 
            e.id === effectId ? { ...e, enabled: !e.enabled } : e
          )
        };
      }
      return t;
    }));
  };

  const addTrack = () => {
    const newTrack = {
      id: tracks.length + 1,
      name: `Track ${tracks.length + 1}`,
      color: 'from-green-500 to-emerald-500',
      muted: false,
      solo: false,
      armed: false,
      volume: 75,
      pan: 0,
      effects: [],
      waveform: true,
      regions: []
    };
    setTracks([...tracks, newTrack]);
  };

  const deleteTrack = (trackId) => {
    setTracks(tracks.filter(t => t.id !== trackId));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const selectedTrackData = tracks.find(t => t.id === selectedTrack);

  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-white">Studio</h1>
          </div>
          <div className="h-6 w-px bg-slate-700 mx-2" />
          <input
            type="text"
            defaultValue="Untitled Project"
            className="bg-transparent text-sm text-slate-300 focus:outline-none focus:text-white px-2 py-1"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-2">
            <FolderOpen className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Save className="w-4 h-4" />
          </Button>
          <div className="h-6 w-px bg-slate-700 mx-1" />
          <Button variant="ghost" size="sm" className="gap-2">
            <Undo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Redo className="w-4 h-4" />
          </Button>
          <div className="h-6 w-px bg-slate-700 mx-1" />
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Sparkles className="w-4 h-4" />
            AI Generate
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Scissors className="w-4 h-4" />
            Extract Stems
          </Button>
          <Button className="gap-2 bg-gradient-to-r from-pink-500 to-orange-500">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-11 h-11 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <Square className="w-5 h-5" />
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsRecording(!isRecording)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                isRecording
                  ? 'bg-red-500 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <Mic className={`w-4 h-4 ${isRecording ? 'text-white' : 'text-red-400'}`} />
            </button>
            <div className="h-6 w-px bg-slate-700 mx-2" />
            <button className="text-slate-400 hover:text-pink-500 transition-colors">
              <Repeat className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-mono text-white">{formatTime(currentTime)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-sm font-mono text-slate-400">{formatTime(duration)}</span>
            <span className="text-xs text-slate-500">120 BPM</span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant={showMixer ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setShowMixer(!showMixer)}
              className="gap-2"
            >
              <Sliders className="w-4 h-4" />
              Mixer
            </Button>
            <Button
              variant={showEffects ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setShowEffects(!showEffects)}
              className="gap-2"
            >
              <Zap className="w-4 h-4" />
              Effects
            </Button>
            <span className="text-xs text-slate-400">Zoom:</span>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-20 h-1 bg-slate-700 rounded-full"
            />
            <span className="text-xs text-slate-300 w-8">{zoom.toFixed(1)}x</span>
          </div>
        </div>
      </div>

      {/* Main Studio Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Controls Sidebar */}
        <div className="w-56 bg-slate-900 border-r border-slate-800 overflow-y-auto">
          <div className="p-3">
            <Button onClick={addTrack} className="w-full gap-2 bg-slate-800 hover:bg-slate-700">
              <Plus className="w-4 h-4" />
              Add Track
            </Button>
          </div>

          {tracks.map((track) => (
            <div
              key={track.id}
              onClick={() => setSelectedTrack(track.id)}
              className={`border-b border-slate-800 p-3 cursor-pointer transition-colors ${
                selectedTrack === track.id ? 'bg-slate-800' : 'hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 flex-1">
                  <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${track.color}`} />
                  <input
                    type="text"
                    value={track.name}
                    onChange={(e) => {
                      setTracks(tracks.map(t => 
                        t.id === track.id ? { ...t, name: e.target.value } : t
                      ));
                    }}
                    className="bg-transparent text-white text-xs font-medium focus:outline-none w-full"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 mb-2">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleArm(track.id); }}
                  className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
                    track.armed
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  R
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleMute(track.id); }}
                  className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
                    track.muted
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  M
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleSolo(track.id); }}
                  className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
                    track.solo
                      ? 'bg-yellow-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  S
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteTrack(track.id); }}
                  className="ml-auto p-1 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              {/* Volume Meter */}
              <div className="mb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400">Vol</span>
                  <span className="text-[10px] text-slate-300">{track.volume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={track.volume}
                  onChange={(e) => updateVolume(track.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-700 rounded-full"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              {/* Pan */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400">Pan</span>
                  <span className="text-[10px] text-slate-300">
                    {track.pan > 0 ? 'R' : track.pan < 0 ? 'L' : 'C'} {Math.abs(track.pan)}
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={track.pan}
                  onChange={(e) => updatePan(track.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-700 rounded-full"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              {/* Effects indicator */}
              {track.effects.length > 0 && (
                <div className="mt-2 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-pink-400" />
                  <span className="text-[10px] text-slate-400">{track.effects.length} FX</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Timeline Area */}
        <div className="flex-1 overflow-auto bg-slate-950">
          {/* Timeline Ruler */}
          <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center px-4 sticky top-0 z-10">
            {Array.from({ length: Math.ceil(duration / 10) }).map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 text-[10px] text-slate-400"
                style={{ width: `${100 * zoom}px` }}
              >
                {i * 10}s
              </div>
            ))}
          </div>

          {/* Tracks Timeline */}
          <div className="relative">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="h-20 border-b border-slate-800 relative"
                style={{ opacity: track.muted ? 0.4 : 1 }}
              >
                {/* Grid */}
                <div className="absolute inset-0 flex">
                  {Array.from({ length: Math.ceil(duration / 10) }).map((_, i) => (
                    <div
                      key={i}
                      className="border-r border-slate-800/50"
                      style={{ width: `${100 * zoom}px` }}
                    />
                  ))}
                </div>

                {/* Audio regions */}
                {track.regions.map((region, ri) => (
                  <div
                    key={ri}
                    className={`absolute top-2 bottom-2 ${region.color} rounded border-2 ${
                      track.armed ? 'border-red-500' : 'border-slate-600'
                    } hover:border-pink-500 transition-colors cursor-move`}
                    style={{
                      left: `${(region.start / duration) * duration * 10 * zoom}px`,
                      width: `${(region.duration / duration) * duration * 10 * zoom}px`
                    }}
                  >
                    {/* Waveform */}
                    <div className="h-full flex items-center justify-around px-1">
                      {Array.from({ length: Math.floor((region.duration / duration) * 30 * zoom) }).map((_, wi) => (
                        <div
                          key={wi}
                          className="w-px bg-white/40 rounded-full"
                          style={{ height: `${30 + Math.random() * 50}%` }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-px bg-pink-500 z-20 pointer-events-none"
              style={{ left: `${(currentTime / duration) * duration * 10 * zoom}px` }}
            >
              <div className="w-3 h-3 bg-pink-500 rounded-full -ml-1.5 -mt-1" />
            </div>
          </div>
        </div>

        {/* Right Sidebar - Effects & Mixer */}
        {(showEffects || showMixer) && (
          <div className="w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto">
            <Tabs defaultValue="effects" className="h-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-800">
                <TabsTrigger value="effects">Effects</TabsTrigger>
                <TabsTrigger value="plugins">Plugins</TabsTrigger>
              </TabsList>

              <TabsContent value="effects" className="p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">Track: {selectedTrackData?.name}</h3>
                  
                  {/* Current Effects */}
                  <div className="space-y-2 mb-4">
                    {selectedTrackData?.effects.map((effect) => (
                      <div key={effect.id} className="bg-slate-800 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleEffect(selectedTrack, effect.id)}
                              className={`w-8 h-8 rounded flex items-center justify-center ${
                                effect.enabled
                                  ? 'bg-pink-500 text-white'
                                  : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              <Zap className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-medium text-white">{effect.name}</span>
                          </div>
                          <button
                            onClick={() => removeEffect(selectedTrack, effect.id)}
                            className="text-slate-400 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {effect.enabled && effect.params && (
                          <div className="space-y-2 mt-3">
                            {Object.entries(effect.params).map(([key, value]) => (
                              <div key={key}>
                                <div className="flex justify-between text-xs text-slate-400 mb-1">
                                  <span>{key}</span>
                                  <span>{value}</span>
                                </div>
                                <input
                                  type="range"
                                  min="-10"
                                  max="10"
                                  value={value}
                                  className="w-full h-1 bg-slate-700 rounded-full"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Add Effect */}
                  <div className="border-t border-slate-800 pt-4">
                    <h4 className="text-xs font-semibold text-slate-400 mb-2">Add Effect</h4>
                    <div className="space-y-1">
                      {effectsLibrary.map((effect) => {
                        const Icon = effect.icon;
                        return (
                          <button
                            key={effect.id}
                            onClick={() => addEffect(selectedTrack, effect)}
                            className="w-full flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded text-left transition-colors"
                          >
                            <Icon className="w-4 h-4 text-pink-400" />
                            <div className="flex-1">
                              <div className="text-sm text-white">{effect.name}</div>
                              <div className="text-xs text-slate-400">{effect.category}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="plugins" className="p-4">
                <div className="text-center py-8">
                  <Grid3x3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 mb-4">Browse VST Plugins</p>
                  <Button className="gap-2 bg-gradient-to-r from-pink-500 to-orange-500">
                    <Plus className="w-4 h-4" />
                    Load VST
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>44.1 kHz</span>
            <span>24-bit</span>
            <span>120 BPM</span>
            <span>4/4</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{tracks.length} Tracks</span>
            <span className="text-pink-400">{isRecording ? '● REC' : isPlaying ? '▶ PLAY' : '⏸ STOP'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
