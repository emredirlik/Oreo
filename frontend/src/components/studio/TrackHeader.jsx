import React, { useState } from 'react';
import {
  Music, Piano, Volume2, Repeat, Layers,
  Eye, EyeOff, Volume, VolumeX, Circle, Lock, Unlock,
  ChevronDown, ChevronRight, MoreVertical, Settings, Trash2
} from 'lucide-react';
import { Button } from '../ui/button';

const TrackHeader = ({
  track,
  onUpdate,
  onDelete,
  isSelected,
  onSelect
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const getTrackIcon = (type) => {
    const icons = {
      audio: Music,
      midi: Piano,
      master: Volume2,
      return: Repeat,
      group: Layers
    };
    const Icon = icons[type] || Music;
    return <Icon className="w-4 h-4" />;
  };

  const toggleMute = () => {
    onUpdate({ ...track, muted: !track.muted });
  };

  const toggleSolo = () => {
    onUpdate({ ...track, solo: !track.solo });
  };

  const toggleRecordArm = () => {
    if (track.type !== 'midi' && track.type !== 'audio') return;
    onUpdate({ ...track, recordArmed: !track.recordArmed });
  };

  const toggleExpand = () => {
    onUpdate({ ...track, expanded: !track.expanded });
  };

  return (
    <div
      className={`flex flex-col border-b border-slate-700 bg-slate-900/50 transition-all ${
        isSelected ? 'ring-2 ring-pink-500/50' : ''
      }`}
      onClick={onSelect}
    >
      {/* Main Track Header */}
      <div className="flex items-center h-16 px-3 gap-2">
        {/* Expand Button */}
        <Button
          onClick={(e) => {
            e.stopPropagation();
            toggleExpand();
          }}
          size="sm"
          variant="ghost"
          className="p-0 w-6 h-6 text-slate-400 hover:text-white"
        >
          {track.expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </Button>

        {/* Track Icon & Color */}
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: track.color + '40', color: track.color }}
        >
          {getTrackIcon(track.type)}
        </div>

        {/* Track Name */}
        <input
          type="text"
          value={track.name}
          onChange={(e) => {
            e.stopPropagation();
            onUpdate({ ...track, name: e.target.value });
          }}
          className="flex-1 bg-transparent text-white text-sm font-medium outline-none focus:bg-slate-800/50 px-2 py-1 rounded"
          onClick={(e) => e.stopPropagation()}
        />

        {/* Controls */}
        <div className="flex items-center gap-1">
          {/* Record Arm */}
          {(track.type === 'audio' || track.type === 'midi') && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                toggleRecordArm();
              }}
              size="sm"
              variant="ghost"
              className={`p-0 w-7 h-7 ${
                track.recordArmed
                  ? 'bg-red-500/20 text-red-400'
                  : 'text-slate-500 hover:text-red-400'
              }`}
              title="Record Arm"
            >
              <Circle className={`w-4 h-4 ${track.recordArmed ? 'fill-current' : ''}`} />
            </Button>
          )}

          {/* Solo */}
          <Button
            onClick={(e) => {
              e.stopPropagation();
              toggleSolo();
            }}
            size="sm"
            variant="ghost"
            className={`p-0 w-7 h-7 text-xs font-bold ${
              track.solo
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'text-slate-500 hover:text-yellow-400'
            }`}
            title="Solo"
          >
            S
          </Button>

          {/* Mute */}
          <Button
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            size="sm"
            variant="ghost"
            className={`p-0 w-7 h-7 ${
              track.muted
                ? 'bg-red-500/20 text-red-400'
                : 'text-slate-500 hover:text-red-400'
            }`}
            title="Mute"
          >
            {track.muted ? <VolumeX className="w-4 h-4" /> : <Volume className="w-4 h-4" />}
          </Button>

          {/* Menu */}
          <div className="relative">
            <Button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              size="sm"
              variant="ghost"
              className="p-0 w-7 h-7 text-slate-500 hover:text-white"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Open track settings
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(track.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-slate-700 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Track
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Controls */}
      {track.expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-slate-800">
          {/* Volume */}
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={track.volume}
              onChange={(e) => {
                e.stopPropagation();
                onUpdate({ ...track, volume: parseFloat(e.target.value) });
              }}
              className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              onClick={(e) => e.stopPropagation()}
            />
            <span className="text-xs text-slate-400 w-10 text-right">
              {Math.round(track.volume * 100)}%
            </span>
          </div>

          {/* Pan */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 w-8">Pan</span>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.01"
              value={track.pan}
              onChange={(e) => {
                e.stopPropagation();
                onUpdate({ ...track, pan: parseFloat(e.target.value) });
              }}
              className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
              onClick={(e) => e.stopPropagation()}
            />
            <span className="text-xs text-slate-400 w-10 text-right">
              {track.pan === 0 ? 'C' : track.pan > 0 ? `R${Math.round(track.pan * 100)}` : `L${Math.round(Math.abs(track.pan) * 100)}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackHeader;