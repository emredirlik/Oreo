import React from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Mic, Circle } from 'lucide-react';
import { Button } from '../ui/button';

const TransportControls = ({
  isPlaying,
  isRecording,
  currentTime,
  duration,
  bpm,
  onPlayPause,
  onStop,
  onRecord,
  onBpmChange,
  onSeek
}) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/95 border-t border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Transport Buttons */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => onSeek(0)}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white"
          >
            <SkipBack className="w-5 h-5" />
          </Button>
          
          <Button
            onClick={onPlayPause}
            size="lg"
            className={`w-12 h-12 rounded-full ${
              isPlaying
                ? 'bg-yellow-500 hover:bg-yellow-600'
                : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-1" />
            )}
          </Button>
          
          <Button
            onClick={onStop}
            size="sm"
            variant="ghost"
            className="text-slate-400 hover:text-white"
          >
            <Square className="w-5 h-5" />
          </Button>
          
          <Button
            onClick={onRecord}
            size="sm"
            className={`${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                : 'bg-slate-700 hover:bg-red-500'
            }`}
          >
            <Circle className={`w-5 h-5 ${isRecording ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Time Display */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-mono text-white font-bold">
              {formatTime(currentTime)}
            </div>
            <div className="text-xs text-slate-400">Current Time</div>
          </div>
          
          <div className="text-slate-600">/</div>
          
          <div className="text-center">
            <div className="text-xl font-mono text-slate-400">
              {formatTime(duration)}
            </div>
            <div className="text-xs text-slate-500">Duration</div>
          </div>
        </div>

        {/* BPM Control */}
        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={bpm}
                onChange={(e) => onBpmChange(parseInt(e.target.value) || 120)}
                min="40"
                max="240"
                className="w-20 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-center font-mono text-lg outline-none focus:border-pink-500"
              />
              <span className="text-slate-400 text-sm font-semibold">BPM</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">Tempo</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransportControls;