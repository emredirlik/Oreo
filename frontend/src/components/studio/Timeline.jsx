import React, { useRef, useEffect, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

const Timeline = ({
  tracks,
  currentTime,
  duration,
  zoom,
  snapEnabled,
  activeTool,
  selectedClipId,
  onClipSelect,
  onClipMove,
  onClipResize,
  onClipDelete,
  onSeek
}) => {
  const timelineRef = useRef(null);
  const [hoveredClip, setHoveredClip] = useState(null);
  const [draggingClip, setDraggingClip] = useState(null);
  const [dragStartX, setDragStartX] = useState(0);
  const wavesurferRefs = useRef({});

  // Grid settings
  const pixelsPerSecond = 100 * zoom;
  const gridSize = snapEnabled ? 0.5 : 0.1; // seconds
  const gridPixels = gridSize * pixelsPerSecond;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const snapToGrid = (value) => {
    if (!snapEnabled) return value;
    return Math.round(value / gridSize) * gridSize;
  };

  const handleTimelineClick = (e) => {
    if (activeTool !== 'select') return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = snapToGrid(x / pixelsPerSecond);
    onSeek(time);
  };

  const handleClipMouseDown = (e, clip) => {
    if (activeTool === 'select' || activeTool === 'move') {
      e.stopPropagation();
      setDraggingClip(clip);
      setDragStartX(e.clientX);
      onClipSelect(clip.id);
    } else if (activeTool === 'erase') {
      e.stopPropagation();
      onClipDelete(clip.id);
    }
  };

  const handleMouseMove = (e) => {
    if (!draggingClip) return;
    
    const deltaX = e.clientX - dragStartX;
    const deltaTime = deltaX / pixelsPerSecond;
    const newStartTime = snapToGrid(draggingClip.startTime + deltaTime);
    
    if (newStartTime >= 0) {
      onClipMove(draggingClip.id, newStartTime);
      setDragStartX(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setDraggingClip(null);
  };

  useEffect(() => {
    if (draggingClip) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingClip]);

  // Initialize waveforms for audio clips
  useEffect(() => {
    tracks.forEach((track) => {
      track.clips?.forEach((clip) => {
        if (clip.type === 'audio' && clip.audioUrl && !wavesurferRefs.current[clip.id]) {
          const container = document.getElementById(`clip-waveform-${clip.id}`);
          if (container) {
            const ws = WaveSurfer.create({
              container: `#clip-waveform-${clip.id}`,
              waveColor: track.color + '60',
              progressColor: track.color,
              cursorWidth: 0,
              barWidth: 2,
              barGap: 1,
              height: 60,
              normalize: true,
              interact: false,
              hideScrollbar: true
            });
            ws.load(clip.audioUrl);
            wavesurferRefs.current[clip.id] = ws;
          }
        }
      });
    });

    return () => {
      Object.values(wavesurferRefs.current).forEach((ws) => ws?.destroy());
      wavesurferRefs.current = {};
    };
  }, [tracks]);

  const timelineWidth = Math.max(duration * pixelsPerSecond, 3000);

  return (
    <div className="flex-1 overflow-auto bg-slate-950">
      <div
        ref={timelineRef}
        className="relative"
        style={{ width: timelineWidth, minHeight: '100%' }}
        onClick={handleTimelineClick}
      >
        {/* Time Ruler */}
        <div className="sticky top-0 z-20 h-10 bg-slate-900 border-b border-slate-700 flex items-center">
          {Array.from({ length: Math.ceil(duration) + 1 }).map((_, i) => (
            <div
              key={i}
              className="absolute flex flex-col items-center"
              style={{ left: i * pixelsPerSecond }}
            >
              <div className="text-xs text-slate-400 font-mono">{formatTime(i)}</div>
              <div className="w-px h-2 bg-slate-600" />
            </div>
          ))}
        </div>

        {/* Tracks with Clips */}
        <div className="relative">
          {tracks.map((track, trackIndex) => (
            <div
              key={track.id}
              className="h-16 border-b border-slate-800 relative"
              style={{ top: trackIndex * 64 }}
            >
              {/* Grid Lines */}
              {snapEnabled && (
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: Math.ceil(timelineWidth / gridPixels) }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute top-0 bottom-0 w-px bg-slate-800/50"
                      style={{ left: i * gridPixels }}
                    />
                  ))}
                </div>
              )}

              {/* Clips */}
              {track.clips?.map((clip) => {
                const clipWidth = clip.duration * pixelsPerSecond;
                const clipLeft = clip.startTime * pixelsPerSecond;

                return (
                  <div
                    key={clip.id}
                    className={`absolute top-1 bottom-1 rounded-lg overflow-hidden cursor-move transition-all ${
                      selectedClipId === clip.id
                        ? 'ring-2 ring-pink-500'
                        : 'ring-1 ring-slate-600'
                    } ${
                      hoveredClip === clip.id ? 'brightness-125' : ''
                    }`}
                    style={{
                      left: clipLeft,
                      width: clipWidth,
                      backgroundColor: track.color + '40',
                      borderLeft: `3px solid ${track.color}`
                    }}
                    onMouseDown={(e) => handleClipMouseDown(e, clip)}
                    onMouseEnter={() => setHoveredClip(clip.id)}
                    onMouseLeave={() => setHoveredClip(null)}
                  >
                    {/* Clip Content */}
                    {clip.type === 'audio' && clip.audioUrl ? (
                      <div id={`clip-waveform-${clip.id}`} className="w-full h-full" />
                    ) : clip.type === 'midi' ? (
                      <div className="flex items-center justify-center h-full text-xs text-white/70">
                        {clip.name || 'MIDI Clip'}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-white/70">
                        {clip.name}
                      </div>
                    )}

                    {/* Fade handles */}
                    <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />
                    <div className="absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-black/30 to-transparent" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Playhead */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-pink-500 z-10 pointer-events-none"
          style={{ left: currentTime * pixelsPerSecond }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-pink-500 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default Timeline;