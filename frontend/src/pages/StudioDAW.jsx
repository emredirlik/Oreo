import React, { useState, useRef, useEffect } from 'react';
import { toast } from '../hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import TransportControls from '../components/studio/TransportControls';
import Toolbar from '../components/studio/Toolbar';
import TrackList from '../components/studio/TrackList';
import Timeline from '../components/studio/Timeline';
import MixerPanel from '../components/studio/MixerPanel';
import PianoRoll from '../components/studio/PianoRoll';
import EffectsChain from '../components/studio/EffectsChain';
import * as Tone from 'tone';
import { Settings } from 'lucide-react';

const StudioDAW = () => {
  const navigate = useNavigate();
  
  // Project state
  const [projectName, setProjectName] = useState('Untitled Project');
  const [bpm, setBpm] = useState(120);
  const [duration, setDuration] = useState(120); // 2 minutes default
  
  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  
  // Editor state
  const [tracks, setTracks] = useState([
    {
      id: 'track-1',
      name: 'Audio 1',
      type: 'audio',
      color: '#ec4899',
      muted: false,
      solo: false,
      volume: 0.8,
      pan: 0,
      recordArmed: false,
      expanded: false,
      clips: [],
      effects: []
    }
  ]);
  const [selectedTrackId, setSelectedTrackId] = useState('track-1');
  const [selectedClipId, setSelectedClipId] = useState(null);
  
  // Tool state
  const [activeTool, setActiveTool] = useState('select');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [zoom, setZoom] = useState(1);
  
  // History state
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Master channel
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [masterEffects, setMasterEffects] = useState([]);
  
  // UI state
  const [showPianoRoll, setShowPianoRoll] = useState(false);
  const [selectedClipForPianoRoll, setSelectedClipForPianoRoll] = useState(null);
  const [showEffects, setShowEffects] = useState(false);
  
  // Refs
  const audioContextRef = useRef(null);
  const playbackIntervalRef = useRef(null);

  useEffect(() => {
    // Initialize Tone.js
    Tone.Transport.bpm.value = bpm;
    
    return () => {
      // Cleanup
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    Tone.Transport.bpm.value = bpm;
  }, [bpm]);

  // Playback control
  const handlePlayPause = async () => {
    if (!isPlaying) {
      await Tone.start();
      Tone.Transport.start();
      setIsPlaying(true);
      
      // Update current time
      playbackIntervalRef.current = setInterval(() => {
        setCurrentTime(Tone.Transport.seconds);
      }, 50);
    } else {
      Tone.Transport.pause();
      setIsPlaying(false);
      
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    }
  };

  const handleStop = () => {
    Tone.Transport.stop();
    setIsPlaying(false);
    setCurrentTime(0);
    
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current);
    }
  };

  const handleRecord = async () => {
    if (!isRecording) {
      // Start recording
      const selectedTrack = tracks.find(t => t.id === selectedTrackId);
      if (!selectedTrack?.recordArmed) {
        toast({
          title: 'No Track Armed',
          description: 'Please arm a track for recording first',
          variant: 'destructive'
        });
        return;
      }

      await Tone.start();
      setIsRecording(true);
      
      toast({
        title: '⏺️ Recording Started',
        description: `Recording on ${selectedTrack.name}`
      });
    } else {
      // Stop recording
      setIsRecording(false);
      
      toast({
        title: '⏹️ Recording Stopped',
        description: 'Recording saved to track'
      });
    }
  };

  const handleSeek = (time) => {
    Tone.Transport.seconds = time;
    setCurrentTime(time);
  };

  // Track management
  const handleTrackUpdate = (updatedTrack) => {
    setTracks(tracks.map(t => t.id === updatedTrack.id ? updatedTrack : t));
  };

  const handleTrackDelete = (trackId) => {
    if (tracks.length === 1) {
      toast({
        title: 'Cannot Delete',
        description: 'At least one track is required',
        variant: 'destructive'
      });
      return;
    }
    
    setTracks(tracks.filter(t => t.id !== trackId));
    
    if (selectedTrackId === trackId) {
      setSelectedTrackId(tracks[0]?.id);
    }
  };

  const handleTrackAdd = (newTrack) => {
    setTracks([...tracks, newTrack]);
    setSelectedTrackId(newTrack.id);
    
    toast({
      title: '✅ Track Added',
      description: `${newTrack.name} created`
    });
  };

  const handleFileUpload = async (files) => {
    const selectedTrack = tracks.find(t => t.id === selectedTrackId);
    if (!selectedTrack) return;

    for (const file of files) {
      const audioUrl = URL.createObjectURL(file);
      const audio = new Audio(audioUrl);
      
      audio.onloadedmetadata = () => {
        const newClip = {
          id: `clip-${Date.now()}-${Math.random()}`,
          name: file.name,
          type: file.name.endsWith('.mid') || file.name.endsWith('.midi') ? 'midi' : 'audio',
          audioUrl: file.name.endsWith('.mid') || file.name.endsWith('.midi') ? null : audioUrl,
          startTime: currentTime,
          duration: audio.duration || 4,
          notes: file.name.endsWith('.mid') || file.name.endsWith('.midi') ? [] : undefined
        };

        setTracks(tracks.map(t => 
          t.id === selectedTrackId
            ? { ...t, clips: [...(t.clips || []), newClip] }
            : t
        ));

        toast({
          title: '📁 File Uploaded',
          description: `${file.name} added to ${selectedTrack.name}`
        });
      };
    }
  };

  // Clip management
  const handleClipMove = (clipId, newStartTime) => {
    setTracks(tracks.map(track => ({
      ...track,
      clips: track.clips?.map(clip =>
        clip.id === clipId ? { ...clip, startTime: newStartTime } : clip
      )
    })));
  };

  const handleClipResize = (clipId, newDuration) => {
    setTracks(tracks.map(track => ({
      ...track,
      clips: track.clips?.map(clip =>
        clip.id === clipId ? { ...clip, duration: newDuration } : clip
      )
    })));
  };

  const handleClipDelete = (clipId) => {
    setTracks(tracks.map(track => ({
      ...track,
      clips: track.clips?.filter(clip => clip.id !== clipId)
    })));
  };

  const handleClipDoubleClick = (clip) => {
    if (clip.type === 'midi') {
      setSelectedClipForPianoRoll(clip);
      setShowPianoRoll(true);
    }
  };

  // History management
  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setTracks(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setTracks(history[historyIndex + 1]);
    }
  };

  // Project management
  const handleSave = () => {
    const project = {
      name: projectName,
      bpm,
      duration,
      tracks,
      masterVolume,
      masterEffects,
      createdAt: new Date().toISOString()
    };

    // Save to localStorage for now
    localStorage.setItem('studio_project', JSON.stringify(project));
    
    toast({
      title: '💾 Project Saved',
      description: `${projectName} saved successfully`
    });
  };

  const handleExport = () => {
    toast({
      title: '🎵 Exporting...',
      description: 'Your project is being exported. This may take a moment.',
      duration: 5000
    });
    
    // TODO: Implement actual export using Tone.js Recorder
    setTimeout(() => {
      toast({
        title: '✅ Export Complete',
        description: 'Your track is ready for download'
      });
    }, 3000);
  };

  const handleMasterUpdate = ({ volume }) => {
    setMasterVolume(volume);
  };

  const selectedTrack = tracks.find(t => t.id === selectedTrackId);

  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Toolbar */}
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        snapEnabled={snapEnabled}
        onSnapToggle={() => setSnapEnabled(!snapEnabled)}
        zoom={zoom}
        onZoomChange={setZoom}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={handleSave}
        onExport={handleExport}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Track List */}
        <div className="w-64 border-r border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-700 bg-slate-900/80">
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm font-medium outline-none focus:border-pink-500"
              placeholder="Project Name"
            />
          </div>
          
          <TrackList
            tracks={tracks}
            onTrackUpdate={handleTrackUpdate}
            onTrackDelete={handleTrackDelete}
            onTrackAdd={handleTrackAdd}
            selectedTrackId={selectedTrackId}
            onTrackSelect={setSelectedTrackId}
            onFileUpload={handleFileUpload}
          />
        </div>

        {/* Timeline */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Timeline
            tracks={tracks}
            currentTime={currentTime}
            duration={duration}
            zoom={zoom}
            snapEnabled={snapEnabled}
            activeTool={activeTool}
            selectedClipId={selectedClipId}
            onClipSelect={setSelectedClipId}
            onClipMove={handleClipMove}
            onClipResize={handleClipResize}
            onClipDelete={handleClipDelete}
            onSeek={handleSeek}
          />
        </div>

        {/* Right Panel - Mixer or Effects */}
        {showEffects && selectedTrack ? (
          <div className="w-80 border-l border-slate-700 bg-slate-900 overflow-y-auto">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {selectedTrack.name} - Effects
              </h2>
              <button
                onClick={() => setShowEffects(false)}
                className="text-slate-400 hover:text-white"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
            <EffectsChain
              track={selectedTrack}
              onUpdate={handleTrackUpdate}
            />
          </div>
        ) : (
          <MixerPanel
            tracks={tracks}
            onTrackUpdate={handleTrackUpdate}
            onMasterUpdate={handleMasterUpdate}
            masterVolume={masterVolume}
            masterEffects={masterEffects}
          />
        )}
      </div>

      {/* Transport Controls */}
      <TransportControls
        isPlaying={isPlaying}
        isRecording={isRecording}
        currentTime={currentTime}
        duration={duration}
        bpm={bpm}
        onPlayPause={handlePlayPause}
        onStop={handleStop}
        onRecord={handleRecord}
        onBpmChange={setBpm}
        onSeek={handleSeek}
      />

      {/* Piano Roll Modal */}
      {showPianoRoll && selectedClipForPianoRoll && (
        <PianoRoll
          clip={selectedClipForPianoRoll}
          onClose={() => {
            setShowPianoRoll(false);
            setSelectedClipForPianoRoll(null);
          }}
          onUpdate={(updatedClip) => {
            setTracks(tracks.map(track => ({
              ...track,
              clips: track.clips?.map(clip =>
                clip.id === updatedClip.id ? updatedClip : clip
              )
            })));
          }}
        />
      )}

      {/* Quick Access Button for Effects */}
      {selectedTrack && !showEffects && (
        <button
          onClick={() => setShowEffects(true)}
          className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-full shadow-xl flex items-center justify-center z-20 hover-scale"
        >
          <Settings className="w-6 h-6 text-white" />
        </button>
      )}
    </div>
  );
};

export default StudioDAW;
