import React, { useState } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Mic,
  Volume2,
  VolumeX,
  Scissors,
  Upload,
  Download,
  Plus,
  Trash2,
  Copy,
  Sparkles,
  Music2,
  Layers
} from 'lucide-react';
import { Button } from '../components/ui/button';

const Studio = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [zoom, setZoom] = useState(1);
  const [tracks, setTracks] = useState([
    {
      id: 1,
      name: 'Vocals',
      color: 'from-pink-500 to-rose-500',
      muted: false,
      solo: false,
      volume: 80,
      pan: 0,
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
      volume: 75,
      pan: 0,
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
      volume: 70,
      pan: -20,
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
      volume: 65,
      pan: 20,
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

  const updateVolume = (trackId, volume) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, volume } : t));
  };

  const updatePan = (trackId, pan) => {
    setTracks(tracks.map(t => t.id === trackId ? { ...t, pan } : t));
  };

  const deleteTrack = (trackId) => {
    setTracks(tracks.filter(t => t.id !== trackId));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Studio</h1>
          </div>
          <div className="h-6 w-px bg-slate-700 mx-2" />
          <span className="text-sm text-slate-400">Untitled Project</span>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="w-4 h-4" />
            Import Audio
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Sparkles className="w-4 h-4" />
            Generate AI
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
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-0.5" />
              )}
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <Square className="w-5 h-5" />
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-red-400 hover:text-red-300 transition-colors">
              <Mic className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-mono text-slate-300">{formatTime(currentTime)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-sm font-mono text-slate-400">{formatTime(duration)}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Zoom:</span>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-24 h-1 bg-slate-700 rounded-full appearance-none cursor-pointer"
            />
            <span className="text-sm text-slate-300 w-8">{zoom.toFixed(1)}x</span>
          </div>
        </div>
      </div>

      {/* Main Studio Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Controls Sidebar */}
        <div className="w-64 bg-slate-900 border-r border-slate-800 overflow-y-auto">
          <div className="p-4">
            <Button className="w-full gap-2 bg-slate-800 hover:bg-slate-700">
              <Plus className="w-4 h-4" />
              Add Track
            </Button>
          </div>

          {tracks.map((track) => (
            <div
              key={track.id}
              className="border-b border-slate-800 p-4 hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${track.color}`} />
                  <input
                    type="text"
                    value={track.name}
                    onChange={(e) => {
                      setTracks(tracks.map(t => 
                        t.id === track.id ? { ...t, name: e.target.value } : t
                      ));
                    }}
                    className="bg-transparent text-white text-sm font-medium focus:outline-none focus:bg-slate-800 px-1 rounded"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleMute(track.id)}
                    className={`px-2 py-1 text-xs rounded transition-colors ${
                      track.muted
                        ? 'bg-red-500 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    M
                  </button>
                  <button
                    onClick={() => toggleSolo(track.id)}
                    className={`px-2 py-1 text-xs rounded transition-colors ${
                      track.solo
                        ? 'bg-yellow-500 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    S
                  </button>
                </div>
              </div>

              {/* Volume */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-400">Volume</span>
                  <span className="text-xs text-slate-300">{track.volume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={track.volume}
                  onChange={(e) => updateVolume(track.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${track.volume}%, #334155 ${track.volume}%, #334155 100%)`
                  }}
                />
              </div>

              {/* Pan */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-400">Pan</span>
                  <span className="text-xs text-slate-300">{track.pan > 0 ? 'R' : track.pan < 0 ? 'L' : 'C'} {Math.abs(track.pan)}</span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={track.pan}
                  onChange={(e) => updatePan(track.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button className="flex-1 px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-slate-300 transition-colors">
                  <Copy className="w-3 h-3 mx-auto" />
                </button>
                <button
                  onClick={() => deleteTrack(track.id)}
                  className="flex-1 px-2 py-1 bg-slate-700 hover:bg-red-600 rounded text-xs text-slate-300 hover:text-white transition-colors"
                >
                  <Trash2 className="w-3 h-3 mx-auto" />
                </button>
              </div>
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
                className="flex-shrink-0 text-xs text-slate-400"
                style={{ width: `${100 * zoom}px` }}
              >
                {i * 10}s
              </div>
            ))}
          </div>

          {/* Tracks Timeline */}
          <div className="relative">
            {tracks.map((track, index) => (
              <div
                key={track.id}
                className="h-24 border-b border-slate-800 relative"
                style={{ opacity: track.muted ? 0.5 : 1 }}
              >
                {/* Grid lines */}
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
                    className={`absolute top-2 bottom-2 ${region.color} rounded-lg border-2 border-slate-600 hover:border-pink-500 transition-colors cursor-move`}
                    style={{
                      left: `${(region.start / duration) * duration * 10 * zoom}px`,
                      width: `${(region.duration / duration) * duration * 10 * zoom}px`
                    }}
                  >
                    {/* Waveform simulation */}
                    <div className="h-full flex items-center justify-around px-1">
                      {Array.from({ length: 20 }).map((_, wi) => (
                        <div
                          key={wi}
                          className="w-0.5 bg-white/40 rounded-full"
                          style={{
                            height: `${30 + Math.random() * 50}%`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-pink-500 z-20 pointer-events-none"
              style={{
                left: `${(currentTime / duration) * duration * 10 * zoom}px`
              }}
            >
              <div className="w-3 h-3 bg-pink-500 rounded-full -ml-1.5 -mt-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="bg-slate-900 border-t border-slate-800 p-4">
        <div className="flex items-center justify-between text-sm text-slate-400">
          <div className="flex items-center gap-6">
            <span>Sample Rate: 44.1 kHz</span>
            <span>Bit Depth: 24-bit</span>
            <span>Tempo: 120 BPM</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>{tracks.length} Tracks</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
