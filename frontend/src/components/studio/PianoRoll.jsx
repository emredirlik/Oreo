import React, { useState, useRef, useEffect } from 'react';
import { X, Grid3x3, Scissors, Copy, Music, Trash2, Plus } from 'lucide-react';
import { Button } from '../ui/button';
import * as Tone from 'tone';

const PianoRoll = ({ clip, onClose, onUpdate }) => {
  const [notes, setNotes] = useState(clip?.notes || []);
  const [selectedNotes, setSelectedNotes] = useState(new Set());
  const [activeTool, setActiveTool] = useState('draw'); // draw, select, erase
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef(null);
  const synthRef = useRef(null);

  // Piano roll settings
  const noteHeight = 12 * zoom;
  const pixelsPerBeat = 100 * zoom;
  const minNote = 21; // A0
  const maxNote = 108; // C8
  const noteCount = maxNote - minNote + 1;

  // Snap to grid (16th notes)
  const snapValue = snapEnabled ? 0.25 : 0.01; // beats

  useEffect(() => {
    // Initialize Tone.js synth
    synthRef.current = new Tone.PolySynth(Tone.Synth).toDestination();
    return () => {
      synthRef.current?.dispose();
    };
  }, []);

  const snapToGrid = (value) => {
    if (!snapEnabled) return value;
    return Math.round(value / snapValue) * snapValue;
  };

  const midiToNoteName = (midiNote) => {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const octave = Math.floor(midiNote / 12) - 1;
    const noteName = notes[midiNote % 12];
    return `${noteName}${octave}`;
  };

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const beat = snapToGrid(x / pixelsPerBeat);
    const noteIndex = Math.floor(y / noteHeight);
    const midiNote = maxNote - noteIndex;

    if (activeTool === 'draw') {
      // Add note
      const newNote = {
        id: `note-${Date.now()}`,
        pitch: midiNote,
        start: beat,
        duration: snapEnabled ? 0.25 : 0.5,
        velocity: 80
      };
      setNotes([...notes, newNote]);
      
      // Play note preview
      synthRef.current?.triggerAttackRelease(
        midiToNoteName(midiNote),
        '8n',
        Tone.now()
      );
    } else if (activeTool === 'erase') {
      // Remove note at this position
      const clickedNote = notes.find(
        (n) =>
          n.pitch === midiNote &&
          beat >= n.start &&
          beat < n.start + n.duration
      );
      if (clickedNote) {
        setNotes(notes.filter((n) => n.id !== clickedNote.id));
      }
    }
  };

  const handleQuantize = () => {
    const quantized = notes.map((note) => ({
      ...note,
      start: snapToGrid(note.start),
      duration: snapToGrid(note.duration)
    }));
    setNotes(quantized);
  };

  const handleSave = () => {
    onUpdate({ ...clip, notes });
    onClose();
  };

  const drawPianoRoll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    // Horizontal lines (notes)
    for (let i = 0; i <= noteCount; i++) {
      const y = i * noteHeight;
      const noteNum = maxNote - i;
      const isBlackKey = [1, 3, 6, 8, 10].includes(noteNum % 12);
      
      // Highlight white keys
      if (!isBlackKey) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, y, width, noteHeight);
      }

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Vertical lines (beats)
    for (let i = 0; i < 64; i++) {
      const x = i * pixelsPerBeat;
      ctx.strokeStyle = i % 4 === 0 ? '#334155' : '#1e293b';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Draw notes
    notes.forEach((note) => {
      const x = note.start * pixelsPerBeat;
      const y = (maxNote - note.pitch) * noteHeight;
      const w = note.duration * pixelsPerBeat;
      const h = noteHeight - 2;

      // Note background
      const isSelected = selectedNotes.has(note.id);
      ctx.fillStyle = isSelected ? '#ec4899' : '#8b5cf6';
      ctx.fillRect(x, y + 1, w, h);

      // Note border
      ctx.strokeStyle = isSelected ? '#f472b6' : '#a78bfa';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y + 1, w, h);

      // Velocity indicator
      const velocityAlpha = note.velocity / 127;
      ctx.fillStyle = `rgba(255, 255, 255, ${velocityAlpha * 0.3})`;
      ctx.fillRect(x, y + 1, w, h);
    });
  };

  useEffect(() => {
    drawPianoRoll();
  }, [notes, selectedNotes, zoom, snapEnabled]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8">
      <div className="bg-slate-900 rounded-2xl border-2 border-pink-500/50 w-full h-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <Music className="w-6 h-6 text-pink-400" />
            <h2 className="text-xl font-bold text-white">Piano Roll - {clip?.name}</h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Tools */}
            <Button
              onClick={() => setActiveTool('draw')}
              size="sm"
              variant="ghost"
              className={activeTool === 'draw' ? 'bg-pink-500/20 text-pink-400' : 'text-slate-400'}
            >
              <Plus className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setActiveTool('erase')}
              size="sm"
              variant="ghost"
              className={activeTool === 'erase' ? 'bg-pink-500/20 text-pink-400' : 'text-slate-400'}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setSnapEnabled(!snapEnabled)}
              size="sm"
              variant="ghost"
              className={snapEnabled ? 'bg-purple-500/20 text-purple-400' : 'text-slate-400'}
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
            <Button onClick={handleQuantize} size="sm" variant="ghost" className="text-slate-400">
              Quantize
            </Button>

            <div className="w-px h-6 bg-slate-700 mx-2" />

            <Button onClick={handleSave} size="sm" className="bg-gradient-to-r from-pink-500 to-purple-500">
              Save
            </Button>
            <Button onClick={onClose} size="sm" variant="ghost" className="text-slate-400">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Piano Roll Canvas */}
        <div className="flex-1 overflow-auto relative">
          {/* Piano Keys (Left side) */}
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-slate-950 border-r border-slate-700 z-10">
            {Array.from({ length: noteCount }).map((_, i) => {
              const midiNote = maxNote - i;
              const isBlackKey = [1, 3, 6, 8, 10].includes(midiNote % 12);
              const isC = midiNote % 12 === 0;

              return (
                <div
                  key={i}
                  className={`flex items-center justify-center text-xs ${
                    isBlackKey ? 'bg-slate-800 text-slate-400' : 'bg-slate-900 text-slate-300'
                  } border-b border-slate-800`}
                  style={{ height: noteHeight }}
                  onClick={() => {
                    synthRef.current?.triggerAttackRelease(midiToNoteName(midiNote), '8n');
                  }}
                >
                  {isC && midiToNoteName(midiNote)}
                </div>
              );
            })}
          </div>

          {/* Canvas */}
          <div className="ml-16">
            <canvas
              ref={canvasRef}
              width={6400 * zoom}
              height={noteCount * noteHeight}
              onClick={handleCanvasClick}
              className="cursor-crosshair"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-700 flex items-center justify-between">
          <div className="text-sm text-slate-400">
            Notes: {notes.length} | Tool: {activeTool} | Snap: {snapEnabled ? 'ON' : 'OFF'}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Zoom:</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-32 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-pink"
            />
            <span className="text-sm text-white font-mono">{Math.round(zoom * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PianoRoll;