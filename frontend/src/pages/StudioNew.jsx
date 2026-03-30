import React, { useState, useRef, useEffect } from 'react';
import {
  Play, Pause, Square, SkipBack, SkipForward, Mic, Volume2,
  Scissors, Upload, Download, Plus, Trash2, Sparkles, Music2, Layers,
  Settings, Sliders, Waves, Zap, Radio, Filter, Repeat, Shuffle,
  Save, FolderOpen, Undo, Redo, Maximize2, Grid3x3, ChevronDown,
  Music, Wand2, Split, Crop, Copy, Lock, Unlock
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const StudioNew = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(240); // 4 minutes
  const [zoom, setZoom] = useState(1);
  const [bpm, setBpm] = useState(120);
  const [timeSignature, setTimeSignature] = useState('4/4');
  const [selectedTrack, setSelectedTrack] = useState(1);
  const [showMixer, setShowMixer] = useState(true);
  const [showEffects, setShowEffects] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);

  const [tracks, setTracks] = useState([
    {
      id: 1,
      name: 'Vocals',
      type: 'audio',
      color: 'from-pink-500 to-rose-500',
      muted: false,
      solo: false,
      armed: false,
      locked: false,
      volume: 80,
      pan: 0,
      effects: ['EQ', 'Reverb'],
      clips: [
        { id: 'c1', start: 0, duration: 60, name: 'Verse 1' },
        { id: 'c2', start: 80, duration: 40, name: 'Chorus' }
      ]
    },
    {
      id: 2,
      name: 'Drums',
      type: 'stems',
      color: 'from-orange-500 to-amber-500',
      muted: false,
      solo: false,
      armed: false,
      locked: false,
      volume: 75,
      pan: 0,
      effects: ['Compressor'],
      clips: [
        { id: 'c3', start: 0, duration: 120, name: 'Full Beat' }
      ]
    },
    {
      id: 3,
      name: 'Bass',
      type: 'stems',
      color: 'from-purple-500 to-indigo-500',
      muted: false,
      solo: false,
      armed: false,
      locked: false,
      volume: 70,
      pan: -20,
      effects: ['EQ', 'Distortion'],
      clips: [
        { id: 'c4', start: 20, duration: 100, name: 'Bassline' }
      ]
    },
    {
      id: 4,
      name: 'Synth',
      type: 'ai-generated',
      color: 'from-cyan-500 to-blue-500',
      muted: false,
      solo: false,
      armed: false,
      locked: false,
      volume: 65,
      pan: 20,
      effects: ['Filter', 'Delay'],
      clips: [
        { id: 'c5', start: 40, duration: 80, name: 'Pad' }
      ]
    }
  ]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMute = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, muted: !t.muted } : t));
  };

  const toggleSolo = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, solo: !t.solo } : t));
  };

  const toggleArm = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, armed: !t.armed } : t));
  };

  const toggleLock = (trackId) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, locked: !t.locked } : t));
  };

  const updateVolume = (trackId, volume) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, volume } : t));
  };

  const updatePan = (trackId, pan) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, pan } : t));
  };

  const addTrack = () => {
    const newTrack = {
      id: tracks.length + 1,
      name: `Track ${tracks.length + 1}`,
      type: 'audio',
      color: 'from-green-500 to-emerald-500',
      muted: false,
      solo: false,
      armed: false,
      locked: false,
      volume: 75,
      pan: 0,
      effects: [],
      clips: []
    };
    setTracks([...tracks, newTrack]);
  };

  const deleteTrack = (trackId) => {
    if (tracks.length > 1) {
      setTracks(tracks.filter(t => t.id !== trackId));
    }
  };

  const extractStems = () => {
    // Mock stem extraction - would integrate with Suno API
    alert('🎵 Extracting 12 stems: Vocals, Drums, Bass, Guitar, Piano, Synth, Strings, Brass, Woodwinds, Pads, FX, Ambience');
  };

  const generateAIStem = (type) => {
    alert(`✨ Generating AI ${type} stem to match your track...`);
  };

  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-white">Suno Studio</h1>
          </div>
          <div className="h-6 w-px bg-slate-700 mx-2" />
          <input
            type="text"
            defaultValue="My Project"
            className="bg-transparent text-sm text-slate-300 focus:outline-none focus:text-white px-2 py-1 border-b border-transparent hover:border-slate-600 focus:border-pink-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-2 text-slate-300 hover:text-white">
            <FolderOpen className="w-4 h-4" />
            Open
          </Button>
          <Button variant="ghost" size="sm" className="gap-2 text-slate-300 hover:text-white">
            <Save className="w-4 h-4" />
            Save
          </Button>
          <div className="h-6 w-px bg-slate-700 mx-1" />
          <Button variant="ghost" size="sm">
            <Undo className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Redo className="w-4 h-4" />
          </Button>
          <div className="h-6 w-px bg-slate-700 mx-1" />
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="w-4 h-4" />
            Import Audio
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={extractStems}
          >
            <Scissors className="w-4 h-4" />
            Extract Stems
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Sparkles className="w-4 h-4" />
            AI Generate
          </Button>
          <Button className="gap-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-11 h-11 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-pink-500/30"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
            <button 
              onClick={() => setIsPlaying(false)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <Square className="w-5 h-5" />
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsRecording(!isRecording)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                isRecording
                  ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <Mic className={`w-4 h-4 ${isRecording ? 'text-white' : 'text-red-400'}`} />
            </button>
            <div className="h-6 w-px bg-slate-700 mx-2" />
            <button 
              className={`text-slate-400 hover:text-pink-500 transition-colors ${snapToGrid ? 'text-pink-500' : ''}`}
              onClick={() => setSnapToGrid(!snapToGrid)}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button className="text-slate-400 hover:text-pink-500 transition-colors">
              <Repeat className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-lg font-mono text-white">{formatTime(currentTime)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-sm font-mono text-slate-400">{formatTime(duration)}</span>
            <div className="h-6 w-px bg-slate-700 mx-2" />
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={bpm}
                onChange={(e) => setBpm(parseInt(e.target.value))}
                className="w-16 px-2 py-1 bg-slate-800 text-white text-sm rounded border border-slate-700 focus:outline-none focus:border-pink-500"
              />
              <span className="text-xs text-slate-400">BPM</span>
            </div>
            <select
              value={timeSignature}
              onChange={(e) => setTimeSignature(e.target.value)}
              className="px-2 py-1 bg-slate-800 text-white text-sm rounded border border-slate-700 focus:outline-none focus:border-pink-500"
            >
              <option value="4/4">4/4</option>
              <option value="3/4">3/4</option>
              <option value="6/8">6/8</option>
              <option value="7/8">7/8</option>
              <option value="5/4">5/4</option>
            </select>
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
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Zoom:</span>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-20 h-1 bg-slate-700 rounded-full accent-pink-500"
              />
              <span className="text-xs text-slate-300 w-12">{zoom.toFixed(1)}x</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Controls Sidebar */}
        <div className="w-64 bg-slate-900 border-r border-slate-800 overflow-y-auto flex-shrink-0">
          <div className="p-3 border-b border-slate-800">
            <Button onClick={addTrack} className="w-full gap-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600">
              <Plus className="w-4 h-4" />
              Add Track
            </Button>
          </div>

          {/* AI Stem Generator */}
          <div className="p-3 border-b border-slate-800">
            <p className="text-xs font-semibold text-slate-400 mb-2">AI Stem Generator</p>
            <div className="space-y-1">
              {['Drums', 'Bass', 'Melody', 'Vocals', 'Pads'].map((type) => (
                <button
                  key={type}
                  onClick={() => generateAIStem(type)}
                  className="w-full px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-left text-xs text-white transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-3 h-3 text-pink-400" />
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Tracks */}
          {tracks.map((track) => (
            <div
              key={track.id}
              onClick={() => setSelectedTrack(track.id)}
              className={`border-b border-slate-800 p-3 cursor-pointer transition-colors ${
                selectedTrack === track.id ? 'bg-slate-800' : 'hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${track.color} flex-shrink-0`} />
                  <input
                    type="text"
                    value={track.name}
                    onChange={(e) => {
                      setTracks(tracks.map(t => 
                        t.id === track.id ? { ...t, name: e.target.value } : t
                      ));
                    }}
                    className="bg-transparent text-white text-xs font-medium focus:outline-none w-full truncate"
                  />
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleLock(track.id); }}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    {track.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteTrack(track.id); }}
                    className="p-1 text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Track type badge */}
              <div className="mb-2">
                <span className="text-[10px] px-1.5 py-0.5 bg-slate-700 text-slate-300 rounded">
                  {track.type}
                </span>
              </div>

              {/* Track Controls */}
              <div className="flex items-center gap-1 mb-2">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleArm(track.id); }}
                  className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
                    track.armed
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                  disabled={track.locked}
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
              </div>

              {/* Volume */}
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
                  className="w-full h-1 bg-slate-700 rounded-full accent-pink-500"
                  onClick={(e) => e.stopPropagation()}
                  disabled={track.locked}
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
                  className="w-full h-1 bg-slate-700 rounded-full accent-cyan-500"
                  onClick={(e) => e.stopPropagation()}
                  disabled={track.locked}
                />
              </div>

              {/* Effects indicator */}
              {track.effects.length > 0 && (
                <div className="mt-2 flex items-center gap-1 flex-wrap">
                  {track.effects.map((fx, i) => (
                    <span key={i} className="text-[9px] px-1.5 py-0.5 bg-pink-500/20 text-pink-300 rounded">
                      {fx}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Timeline Area */}
        <div className="flex-1 overflow-auto bg-slate-950">
          {/* Timeline Ruler */}
          <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center px-4 sticky top-0 z-10">
            {Array.from({ length: Math.ceil(duration / 10) }).map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 text-[10px] text-slate-400 relative"
                style={{ width: `${100 * zoom}px` }}
              >
                <span className="absolute left-0 top-1/2 -translate-y-1/2">{i * 10}s</span>
                {/* Beat markers */}
                <div className="absolute top-0 left-0 right-0 bottom-0 flex">
                  {Array.from({ length: 10 }).map((_, beat) => (
                    <div
                      key={beat}
                      className="flex-1 border-l border-slate-800/50"
                      style={{ borderLeftWidth: beat % 4 === 0 ? '2px' : '1px' }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tracks Timeline */}
          <div className="relative">
            {tracks.map((track, trackIndex) => (
              <div
                key={track.id}
                className="h-24 border-b border-slate-800 relative"
                style={{ opacity: track.muted ? 0.4 : 1 }}
              >
                {/* Grid */}
                <div className="absolute inset-0 flex">
                  {Array.from({ length: Math.ceil(duration / 10) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-shrink-0 border-r border-slate-800/30"
                      style={{ width: `${100 * zoom}px` }}
                    >
                      {/* Sub-grid for beats */}
                      <div className="h-full flex">
                        {Array.from({ length: 10 }).map((_, beat) => (
                          <div
                            key={beat}
                            className="flex-1 border-r border-slate-800/10"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Audio clips */}
                {track.clips.map((clip) => (
                  <div
                    key={clip.id}
                    className={`absolute top-3 bottom-3 rounded-lg border-2 hover:border-pink-500 transition-all cursor-move ${
                      track.armed ? 'border-red-500' : 'border-slate-600'
                    } bg-gradient-to-br ${track.color} bg-opacity-30 backdrop-blur-sm overflow-hidden group`}
                    style={{
                      left: `${(clip.start / duration) * duration * 10 * zoom}px`,
                      width: `${(clip.duration / duration) * duration * 10 * zoom}px`
                    }}
                  >
                    {/* Waveform visualization */}
                    <div className="h-full flex items-center justify-around px-2 opacity-40">
                      {Array.from({ length: Math.floor((clip.duration / duration) * 40 * zoom) }).map((_, wi) => (
                        <div
                          key={wi}
                          className="w-px bg-white rounded-full"
                          style={{ height: `${30 + Math.random() * 60}%` }}
                        />
                      ))}
                    </div>
                    
                    {/* Clip info */}
                    <div className="absolute inset-0 flex items-center px-3">
                      <span className="text-xs font-semibold text-white drop-shadow-lg">{clip.name}</span>
                    </div>

                    {/* Clip actions (visible on hover) */}
                    <div className="absolute top-1 right-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1 bg-black/50 rounded hover:bg-black/70">
                        <Split className="w-3 h-3 text-white" />
                      </button>
                      <button className="p-1 bg-black/50 rounded hover:bg-black/70">
                        <Crop className="w-3 h-3 text-white" />
                      </button>
                      <button className="p-1 bg-black/50 rounded hover:bg-black/70">
                        <Copy className="w-3 h-3 text-white" />
                      </button>
                    </div>

                    {/* Resize handles */}
                    <div className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-pink-500/50" />
                    <div className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-pink-500/50" />
                  </div>
                ))}

                {/* Warp markers (quantize points) */}
                {snapToGrid && track.clips.length > 0 && (
                  <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: Math.ceil(duration / 4) }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute top-0 bottom-0 w-px bg-cyan-500/20"
                        style={{ left: `${(i * 4 / duration) * duration * 10 * zoom}px` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-px bg-pink-500 z-20 pointer-events-none shadow-lg shadow-pink-500/50"
              style={{ left: `${(currentTime / duration) * duration * 10 * zoom}px` }}
            >
              <div className="w-4 h-4 bg-pink-500 rounded-full -ml-2 -mt-2 shadow-lg shadow-pink-500/50" />
            </div>
          </div>
        </div>

        {/* Right Sidebar - Effects & Details */}
        {(showEffects || showMixer) && (
          <div className="w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto flex-shrink-0">
            <Tabs defaultValue="stems" className="h-full">
              <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                <TabsTrigger value="stems">Stems</TabsTrigger>
                <TabsTrigger value="effects">Effects</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
              </TabsList>

              <TabsContent value="stems" className="p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">Stem Separation</h3>
                  <p className="text-xs text-slate-400 mb-4">
                    Extract up to 12 individual stems from any audio track
                  </p>
                  
                  <Button 
                    onClick={extractStems}
                    className="w-full gap-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 mb-4"
                  >
                    <Scissors className="w-4 h-4" />
                    Extract All Stems
                  </Button>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-400 mb-2">Available Stems:</p>
                    {['Vocals', 'Drums', 'Bass', 'Guitar', 'Piano', 'Synth', 'Strings', 'Brass', 'FX', 'Pads', 'Ambience', 'Other'].map((stem) => (
                      <div key={stem} className="flex items-center justify-between p-2 bg-slate-800 rounded">
                        <span className="text-xs text-white">{stem}</span>
                        <Button size="sm" variant="outline" className="h-6 text-xs">
                          Insert
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="effects" className="p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Track: {tracks.find(t => t.id === selectedTrack)?.name}
                  </h3>
                  
                  <div className="space-y-2">
                    {['EQ', 'Compressor', 'Reverb', 'Delay', 'Distortion', 'Filter', 'Chorus'].map((fx) => (
                      <button
                        key={fx}
                        className="w-full flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-left"
                      >
                        <Zap className="w-4 h-4 text-pink-400" />
                        <span className="text-sm text-white">{fx}</span>
                        <Plus className="w-4 h-4 ml-auto text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="details" className="p-4">
                <div>
                  <h3 className="text-sm font-semibold text-white mb-3">Track Details</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between p-2 bg-slate-800 rounded">
                      <span className="text-slate-400">Sample Rate:</span>
                      <span className="text-white">44.1 kHz</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-800 rounded">
                      <span className="text-slate-400">Bit Depth:</span>
                      <span className="text-white">24-bit</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-800 rounded">
                      <span className="text-slate-400">Format:</span>
                      <span className="text-white">WAV</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-800 rounded">
                      <span className="text-slate-400">Clips:</span>
                      <span className="text-white">{tracks.find(t => t.id === selectedTrack)?.clips.length || 0}</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button className="w-full gap-2">
                      <Download className="w-4 h-4" />
                      Export Track
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>44.1 kHz</span>
            <span>24-bit</span>
            <span>{bpm} BPM</span>
            <span>{timeSignature}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{tracks.length} Tracks</span>
            <span>{tracks.reduce((sum, t) => sum + t.clips.length, 0)} Clips</span>
            <span className={`font-semibold ${isRecording ? 'text-red-400 animate-pulse' : isPlaying ? 'text-pink-400' : 'text-slate-400'}`}>
              {isRecording ? '● REC' : isPlaying ? '▶ PLAY' : '⏸ STOP'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioNew;
