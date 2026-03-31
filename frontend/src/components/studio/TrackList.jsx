import React, { useRef } from 'react';
import TrackHeader from './TrackHeader';
import { Plus, Upload } from 'lucide-react';
import { Button } from '../ui/button';

const TrackList = ({
  tracks,
  onTrackUpdate,
  onTrackDelete,
  onTrackAdd,
  selectedTrackId,
  onTrackSelect,
  onFileUpload
}) => {
  const fileInputRef = useRef(null);

  const handleAddTrack = (type) => {
    const newTrack = {
      id: `track-${Date.now()}`,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${tracks.length + 1}`,
      type,
      color: getRandomColor(),
      muted: false,
      solo: false,
      volume: 0.8,
      pan: 0,
      recordArmed: false,
      expanded: false,
      clips: [],
      effects: []
    };
    onTrackAdd(newTrack);
  };

  const getRandomColor = () => {
    const colors = [
      '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b',
      '#ef4444', '#06b6d4', '#84cc16', '#f97316', '#a855f7'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFileUpload(files);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Track Headers */}
      <div className="flex-1 overflow-y-auto">
        {tracks.map((track) => (
          <TrackHeader
            key={track.id}
            track={track}
            onUpdate={onTrackUpdate}
            onDelete={onTrackDelete}
            isSelected={selectedTrackId === track.id}
            onSelect={() => onTrackSelect(track.id)}
          />
        ))}
      </div>

      {/* Add Track Section */}
      <div className="border-t border-slate-700 p-3 bg-slate-900/80">
        <div className="flex items-center gap-2 mb-2">
          <Button
            onClick={() => handleAddTrack('audio')}
            size="sm"
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Audio
          </Button>
          <Button
            onClick={() => handleAddTrack('midi')}
            size="sm"
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            MIDI
          </Button>
        </div>
        <Button
          onClick={handleFileUploadClick}
          size="sm"
          className="w-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 border border-pink-500/50 text-pink-400 text-xs"
        >
          <Upload className="w-3 h-3 mr-1" />
          Upload Files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="audio/*,.mid,.midi"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default TrackList;