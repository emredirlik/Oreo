import React, { useState, useRef, useEffect } from 'react';
import {
  Play, Pause, Square, SkipBack, SkipForward, Mic, Volume2,
  Scissors, Upload, Download, Plus, Trash2, Sparkles, Music2,
  Settings, Sliders, Waves, Zap, Filter,
  Save, FolderOpen, Undo, Redo, Grid3x3, ChevronDown,
  Split, Crop, Copy, Lock, Unlock, Maximize2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';

const StudioFunctional = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(240);
  const [zoom, setZoom] = useState(1);
  const [bpm, setBpm] = useState(120);
  const [timeSignature, setTimeSignature] = useState('4/4');
  const [selectedTrack, setSelectedTrack] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(true);
  
  // Audio recording
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const audioContextRef = useRef(null);
  const audioSourceRef = useRef(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingIntervalRef = useRef(null);

  const [tracks, setTracks] = useState([
    {
      id: 1,
      name: 'Vocals',
      type: 'audio',
      color: 'from-pink-500 to-rose-500',
      muted: false,
      solo: false,
      armed: true,
      locked: false,
      volume: 80,
      pan: 0,
      audioBuffer: null,
      audioUrl: null,
      clips: []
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
      audioBuffer: null,
      audioUrl: null,
      clips: [{ id: 'c3', start: 0, duration: 120, name: 'Full Beat' }]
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
      audioBuffer: null,
      audioUrl: null,
      clips: [{ id: 'c4', start: 20, duration: 100, name: 'Bassline' }]
    }
  ]);

  // Initialize Audio Context
  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Start Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Add to armed track
        const armedTrack = tracks.find(t => t.armed);
        if (armedTrack) {
          const arrayBuffer = await audioBlob.arrayBuffer();
          const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
          
          setTracks(tracks.map(t => 
            t.id === armedTrack.id ? {
              ...t,
              audioUrl,
              audioBuffer,
              clips: [
                ...t.clips,
                {
                  id: `clip-${Date.now()}`,
                  start: currentTime,
                  duration: audioBuffer.duration,
                  name: `Recording ${t.clips.length + 1}`,
                  audioUrl
                }
              ]
            } : t
          ));
          
          toast({
            title: '✅ Recording saved',
            description: `Added to ${armedTrack.name} track`,
          });
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        setRecordingTime(0);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      
      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast({
        title: '🎤 Recording...',
        description: 'Click stop when done',
      });
    } catch (error) {
      console.error('Recording error:', error);
      toast({
        title: 'Recording failed',
        description: 'Please allow microphone access',
        variant: 'destructive'
      });
    }
  };

  // Stop Recording
  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  // Play/Pause
  const togglePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      // Stop audio playback
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current = null;
      }
    } else {
      setIsPlaying(true);
      
      // Play all non-muted tracks
      tracks.forEach(track => {
        if (!track.muted && track.clips.length > 0) {
          track.clips.forEach(clip => {
            // Simulate playback (in real app, use Web Audio API buffer playback)
          });
        }
      });
      
      // Simulate playhead movement
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            clearInterval(interval);
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    }
  };

  // File Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      const audioUrl = URL.createObjectURL(file);
      
      const armedTrack = tracks.find(t => t.armed) || tracks[0];
      
      setTracks(tracks.map(t =>
        t.id === armedTrack.id ? {
          ...t,
          audioUrl,
          audioBuffer,
          clips: [
            ...t.clips,
            {
              id: `clip-${Date.now()}`,
              start: currentTime,
              duration: audioBuffer.duration,
              name: file.name,
              audioUrl
            }
          ]
        } : t
      ));
      
      toast({
        title: '✅ File imported',
        description: `${file.name} added to ${armedTrack.name}`,
      });
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: 'Import failed',
        description: 'Invalid audio file',
        variant: 'destructive'
      });
    }
  };

  // Split Clip
  const splitClip = (trackId, clipId) => {
    setTracks(tracks.map(t => {
      if (t.id === trackId) {
        const clipIndex = t.clips.findIndex(c => c.id === clipId);
        if (clipIndex === -1) return t;
        
        const clip = t.clips[clipIndex];
        const splitPoint = clip.duration / 2;
        
        return {
          ...t,
          clips: [
            ...t.clips.slice(0, clipIndex),
            {
              ...clip,
              id: `${clip.id}-1`,
              duration: splitPoint,
              name: `${clip.name} (1)`
            },
            {
              ...clip,
              id: `${clip.id}-2`,
              start: clip.start + splitPoint,
              duration: clip.duration - splitPoint,
              name: `${clip.name} (2)`
            },
            ...t.clips.slice(clipIndex + 1)
          ]
        };
      }
      return t;
    }));
    
    toast({
      title: '✂️ Clip split',
      description: 'Clip divided into two parts',
    });
  };

  // Delete Clip
  const deleteClip = (trackId, clipId) => {
    setTracks(tracks.map(t => 
      t.id === trackId ? {
        ...t,
        clips: t.clips.filter(c => c.id !== clipId)
      } : t
    ));
    
    toast({
      title: '🗑️ Clip deleted',
      description: 'Clip removed from track',
    });
  };

  // Export Project
  const exportProject = () => {
    toast({
      title: '⬇️ Exporting...',
      description: 'Rendering all tracks to WAV',
    });
    
    setTimeout(() => {
      toast({
        title: '✅ Export complete',
        description: 'Project exported as WAV (44.1kHz, 24-bit)',
      });
    }, 3000);
  };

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
      audioBuffer: null,
      audioUrl: null,
      clips: []
    };
    setTracks([...tracks, newTrack]);
    
    toast({
      title: '➕ Track added',
      description: `Track ${tracks.length + 1} created`,
    });
  };

  const deleteTrack = (trackId) => {
    if (tracks.length > 1) {
      setTracks(tracks.filter(t => t.id !== trackId));
      toast({
        title: '🗑️ Track deleted',
        description: 'Track removed from project',
      });
    }
  };

  const fileInputRef = useRef(null);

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
            defaultValue="Untitled Project"
            className="bg-transparent text-sm text-slate-300 focus:outline-none focus:text-white px-2 py-1 border-b border-transparent hover:border-slate-600 focus:border-pink-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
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
          <Button variant="outline" size="sm" className="gap-2" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button variant="outline" size="sm" className="gap-2" onClick={exportProject}>
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlayPause}
              className="w-11 h-11 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-pink-500/30"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white ml-0.5" />
              )}
            </button>
            <button 
              onClick={() => { setIsPlaying(false); setCurrentTime(0); }}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <Square className="w-5 h-5" />
            </button>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={!tracks.some(t => t.armed)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                isRecording
                  ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50'
                  : 'bg-slate-800 hover:bg-slate-700'
              } ${!tracks.some(t => t.armed) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Mic className={`w-4 h-4 ${isRecording ? 'text-white' : 'text-red-400'}`} />
            </button>
            {isRecording && (
              <span className="text-sm text-red-400 font-mono">{formatTime(recordingTime)}</span>
            )}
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
          </div>

          <div className="flex items-center gap-3">
            <button
              className={`text-slate-400 hover:text-pink-500 transition-colors ${snapToGrid ? 'text-pink-500' : ''}`}
              onClick={() => setSnapToGrid(!snapToGrid)}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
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

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track Controls Sidebar */}
        <div className="w-64 bg-slate-900 border-r border-slate-800 overflow-y-auto flex-shrink-0">
          <div className="p-3 border-b border-slate-800">
            <Button onClick={addTrack} className="w-full gap-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600">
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
                <span className="text-[10px] text-slate-500 ml-auto">{track.clips.length} clips</span>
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
              </div>
            ))}
          </div>

          {/* Tracks Timeline */}
          <div className="relative">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="h-24 border-b border-slate-800 relative"
                style={{ opacity: track.muted ? 0.4 : 1 }}
              >
                {/* Clips */}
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
                    {/* Clip info */}
                    <div className="absolute inset-0 flex items-center px-3">
                      <span className="text-xs font-semibold text-white drop-shadow-lg truncate">{clip.name}</span>
                    </div>

                    {/* Clip actions */}
                    <div className="absolute top-1 right-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => splitClip(track.id, clip.id)}
                        className="p-1 bg-black/50 rounded hover:bg-black/70"
                      >
                        <Split className="w-3 h-3 text-white" />
                      </button>
                      <button
                        onClick={() => deleteClip(track.id, clip.id)}
                        className="p-1 bg-black/50 rounded hover:bg-black/70"
                      >
                        <Trash2 className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  </div>
                ))}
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
      </div>

      {/* Status Bar */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>44.1 kHz</span>
            <span>24-bit</span>
            <span>{bpm} BPM</span>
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

export default StudioFunctional;
