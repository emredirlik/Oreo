import React, { useState } from 'react';
import { Volume2, Sliders, TrendingUp, Maximize2, ChevronDown } from 'lucide-react';
import { Button } from '../ui/button';

const MixerPanel = ({ tracks, onTrackUpdate, onMasterUpdate, masterVolume, masterEffects }) => {
  const [showMaster, setShowMaster] = useState(true);

  return (
    <div className="w-80 border-l border-slate-700 bg-slate-900 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-pink-400" />
          Mixer
        </h2>
      </div>

      {/* Track Channels */}
      <div className="flex-1 p-4 space-y-4">
        {tracks.map((track) => (
          <div
            key={track.id}
            className="bg-slate-800/50 rounded-xl p-3 border border-slate-700"
          >
            {/* Track Name */}
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: track.color }}
              />
              <span className="text-sm font-medium text-white truncate flex-1">
                {track.name}
              </span>
              <Button size="sm" variant="ghost" className="p-0 w-6 h-6 text-slate-400">
                <ChevronDown className="w-4 h-4" />
              </Button>
            </div>

            {/* Volume Fader */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Volume</span>
                <span className="text-xs text-white font-mono">
                  {Math.round(track.volume * 100)}%
                </span>
              </div>
              <div className="relative h-24 bg-slate-900 rounded-lg overflow-hidden">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={track.volume}
                  onChange={(e) =>
                    onTrackUpdate({ ...track, volume: parseFloat(e.target.value) })
                  }
                  className="absolute inset-0 w-full h-full appearance-none bg-transparent cursor-pointer vertical-slider"
                  style={{
                    writingMode: 'bt-lr',
                    WebkitAppearance: 'slider-vertical',
                    width: '100%'
                  }}
                />
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-pink-500 to-purple-500 pointer-events-none"
                  style={{ height: `${track.volume * 100}%` }}
                />
              </div>
            </div>

            {/* Pan */}
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Pan</span>
                <span className="text-xs text-white font-mono">
                  {track.pan === 0
                    ? 'C'
                    : track.pan > 0
                    ? `R${Math.round(track.pan * 100)}`
                    : `L${Math.round(Math.abs(track.pan) * 100)}`}
                </span>
              </div>
              <input
                type="range"
                min="-1"
                max="1"
                step="0.01"
                value={track.pan}
                onChange={(e) =>
                  onTrackUpdate({ ...track, pan: parseFloat(e.target.value) })
                }
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer slider-pink"
              />
            </div>

            {/* FX Count */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">FX: {track.effects?.length || 0}</span>
              <Button
                size="sm"
                variant="ghost"
                className="text-pink-400 hover:text-pink-300 h-6 px-2"
              >
                Add
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Master Channel */}
      <div className="border-t-2 border-pink-500/30 p-4">
        <div
          className="bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-xl p-4 border-2 border-pink-500/50"
        >
          <div className="flex items-center gap-2 mb-3">
            <Volume2 className="w-5 h-5 text-pink-400" />
            <span className="text-sm font-bold text-white">MASTER</span>
          </div>

          {/* Master Volume */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-300">Volume</span>
              <span className="text-xs text-white font-mono font-bold">
                {Math.round(masterVolume * 100)}%
              </span>
            </div>
            <div className="relative h-32 bg-slate-900 rounded-lg overflow-hidden">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={masterVolume}
                onChange={(e) => onMasterUpdate({ volume: parseFloat(e.target.value) })}
                className="absolute inset-0 w-full h-full appearance-none bg-transparent cursor-pointer"
                style={{
                  writingMode: 'bt-lr',
                  WebkitAppearance: 'slider-vertical',
                  width: '100%'
                }}
              />
              <div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-pink-500 via-purple-500 to-blue-500 pointer-events-none"
                style={{ height: `${masterVolume * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MixerPanel;