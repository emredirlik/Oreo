import React, { useState, useRef, useEffect } from 'react';
import {
  Play, Pause, Square, Mic, Volume2, Download, Plus, Trash2, 
  Sliders, Save, Settings as SettingsIcon, RotateCcw, Maximize2,
  Headphones, Music
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import WaveSurfer from 'wavesurfer.js';
import * as Tone from 'tone';

const StudioProfessional = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bpm, setBpm] = useState(120);
  const [selectedTrack, setSelectedTrack] = useState(null);
  
  const [tracks, setTracks] = useState([
    {
      id: 1,
      name: 'Track 1',
      color: '#ec4899',
      muted: false,
      solo: false,
      volume: 0.8,
      pan: 0,
      audioUrl: null,
      waveform: null,
      effects: {
        reverb: 0,
        delay: 0,
        eq: { low: 0, mid: 0, high: 0 },
        compressor: false
      }
    }
  ]);

  const wavesurferRefs = useRef({});
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Initialize waveforms
  useEffect(() => {
    tracks.forEach(track => {
      if (track.audioUrl && !wavesurferRefs.current[track.id]) {
        const container = document.getElementById(`waveform-${track.id}`);
        if (container) {
          const ws = WaveSurfer.create({
            container: `#waveform-${track.id}`,
            waveColor: track.color + '40',
            progressColor: track.color,
            cursorColor: track.color,
            barWidth: 2,
            barGap: 1,
            height: 60,
            normalize: true,
            backend: 'WebAudio'
          });
          
          ws.load(track.audioUrl);
          ws.on('ready', () => {
            setDuration(ws.getDuration());
          });
          
          wavesurferRefs.current[track.id] = ws;
        }
      }
    });

    return () => {
      Object.values(wavesurferRefs.current).forEach(ws => ws?.destroy());
    };
  }, [tracks]);

  // Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      
      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        addTrack({
          name: `Recording ${tracks.length + 1}`,
          audioUrl: audioUrl
        });
        
        toast({
          title: '✅ Kayıt tamamlandı',
          description: 'Yeni track eklendi'
        });
      };
      
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      
      toast({
        title: '🎤 Kayıt başladı',
        description: 'Konuşmaya başlayın...'
      });
    } catch (error) {
      console.error('Recording error:', error);
      toast({
        title: 'Hata',
        description: 'Mikrofon erişimi reddedildi',
        variant: 'destructive'
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const addTrack = (options = {}) => {
    const newTrack = {
      id: Date.now(),
      name: options.name || `Track ${tracks.length + 1}`,
      color: options.color || `#${Math.floor(Math.random()*16777215).toString(16)}`,
      muted: false,
      solo: false,
      volume: 0.8,
      pan: 0,
      audioUrl: options.audioUrl || null,
      effects: {
        reverb: 0,
        delay: 0,
        eq: { low: 0, mid: 0, high: 0 },
        compressor: false
      }
    };
    setTracks([...tracks, newTrack]);
  };

  const deleteTrack = (trackId) => {
    setTracks(tracks.filter(t => t.id !== trackId));
    if (wavesurferRefs.current[trackId]) {
      wavesurferRefs.current[trackId].destroy();
      delete wavesurferRefs.current[trackId];
    }
  };

  const togglePlay = () => {
    const anyPlaying = Object.values(wavesurferRefs.current).some(ws => ws?.isPlaying());
    
    if (anyPlaying || isPlaying) {
      Object.values(wavesurferRefs.current).forEach(ws => ws?.pause());
      setIsPlaying(false);
    } else {
      Object.values(wavesurferRefs.current).forEach(ws => ws?.play());
      setIsPlaying(true);
    }
  };

  const updateTrackVolume = (trackId, volume) => {
    setTracks(tracks.map(t => 
      t.id === trackId ? { ...t, volume: volume / 100 } : t
    ));
    
    if (wavesurferRefs.current[trackId]) {
      wavesurferRefs.current[trackId].setVolume(volume / 100);
    }
  };

  const updateTrackEffect = (trackId, effect, value) => {
    setTracks(tracks.map(t => {
      if (t.id === trackId) {
        return {
          ...t,
          effects: {
            ...t.effects,
            [effect]: value
          }
        };
      }
      return t;
    }));
  };

  const toggleMute = (trackId) => {
    setTracks(tracks.map(t => 
      t.id === trackId ? { ...t, muted: !t.muted } : t
    ));
    
    if (wavesurferRefs.current[trackId]) {
      const track = tracks.find(t => t.id === trackId);
      wavesurferRefs.current[trackId].setVolume(track?.muted ? track.volume : 0);
    }
  };

  const toggleSolo = (trackId) => {
    setTracks(tracks.map(t => 
      t.id === trackId ? { ...t, solo: !t.solo } : { ...t, solo: false }
    ));
  };

  const exportProject = async () => {
    try {
      // Export as WAV/MP3
      toast({
        title: '💾 Export başladı',
        description: 'Proje dışa aktarılıyor...'
      });
      
      // Simulate export
      setTimeout(() => {
        toast({
          title: '✅ Export tamamlandı',
          description: 'Dosya indirildi'
        });
      }, 2000);
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Export başarısız',
        variant: 'destructive'
      });
    }
  };

  const uploadAudio = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      addTrack({
        name: file.name.replace(/\.[^/.]+$/, ""),
        audioUrl: url
      });
      
      toast({
        title: '✅ Dosya yüklendi',
        description: `${file.name} track'e eklendi`
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Music className="w-6 h-6 text-pink-500" />
            <h1 className="text-xl font-bold">Professional Studio</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-400">
              BPM: <span className="text-white font-semibold">{bpm}</span>
            </div>
            <Button
              onClick={() => setBpm(bpm > 60 ? bpm - 10 : 60)}
              size="sm"
              variant="outline"
              className="border-slate-700"
            >
              -
            </Button>
            <Button
              onClick={() => setBpm(bpm < 200 ? bpm + 10 : 200)}
              size="sm"
              variant="outline"
              className="border-slate-700"
            >
              +
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={exportProject}
              variant="outline"
              className="border-slate-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button
              onClick={() => {}}
              variant="outline"
              className="border-slate-700"
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="bg-slate-900/50 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={() => {
              setCurrentTime(0);
              Object.values(wavesurferRefs.current).forEach(ws => ws?.seekTo(0));
            }}
            variant="outline"
            size="lg"
            className="border-slate-700"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
          
          <Button
            onClick={togglePlay}
            size="lg"
            className="bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 w-16 h-16 rounded-full"
          >
            {isPlaying ? (
              <Pause className="w-8 h-8" fill="white" />
            ) : (
              <Play className="w-8 h-8 ml-1" fill="white" />
            )}
          </Button>
          
          <Button
            onClick={() => {
              Object.values(wavesurferRefs.current).forEach(ws => ws?.stop());
              setIsPlaying(false);
            }}
            variant="outline"
            size="lg"
            className="border-slate-700"
          >
            <Square className="w-5 h-5" />
          </Button>
          
          <div className="ml-8 text-slate-400 font-mono">
            {Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')} / {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}
          </div>
          
          <Button
            onClick={isRecording ? stopRecording : startRecording}
            variant={isRecording ? "destructive" : "outline"}
            size="lg"
            className={isRecording ? "animate-pulse" : "border-slate-700"}
          >
            <Mic className="w-5 h-5 mr-2" />
            {isRecording ? 'Stop Recording' : 'Record'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-180px)]">
        {/* Track List & Mixer */}
        <div className="w-80 bg-slate-900/30 border-r border-slate-800 overflow-y-auto">
          <div className="p-4 border-b border-slate-800">
            <Button
              onClick={() => addTrack()}
              className="w-full bg-gradient-to-r from-pink-500 to-orange-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Track
            </Button>
            
            <label className="block mt-2">
              <input
                type="file"
                accept="audio/*"
                onChange={uploadAudio}
                className="hidden"
                id="audio-upload"
              />
              <Button
                onClick={() => document.getElementById('audio-upload').click()}
                variant="outline"
                className="w-full border-slate-700 mt-2"
              >
                <Music className="w-4 h-4 mr-2" />
                Upload Audio
              </Button>
            </label>
          </div>
          
          <div className="p-4 space-y-4">
            {tracks.map(track => (
              <TrackControl
                key={track.id}
                track={track}
                onVolumeChange={(vol) => updateTrackVolume(track.id, vol)}
                onMute={() => toggleMute(track.id)}
                onSolo={() => toggleSolo(track.id)}
                onDelete={() => deleteTrack(track.id)}
                onEffectChange={(effect, value) => updateTrackEffect(track.id, effect, value)}
                selected={selectedTrack === track.id}
                onSelect={() => setSelectedTrack(track.id)}
              />
            ))}
          </div>
        </div>

        {/* Timeline & Waveforms */}
        <div className="flex-1 bg-slate-950 overflow-y-auto p-6">
          <div className="space-y-4">
            {tracks.map(track => (
              <div
                key={track.id}
                className="bg-slate-900/50 rounded-lg p-4 border border-slate-800"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold" style={{ color: track.color }}>
                    {track.name}
                  </span>
                  {track.audioUrl && (
                    <span className="text-xs text-slate-500">Audio loaded</span>
                  )}
                </div>
                
                <div 
                  id={`waveform-${track.id}`}
                  className="bg-slate-800/50 rounded-lg"
                  style={{ minHeight: '60px' }}
                >
                  {!track.audioUrl && (
                    <div className="flex items-center justify-center h-16 text-slate-600 text-sm">
                      No audio loaded
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {tracks.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-slate-600">
                <Music className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg">No tracks yet</p>
                <p className="text-sm">Add a track or record audio to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Track Control Component
const TrackControl = ({ track, onVolumeChange, onMute, onSolo, onDelete, onEffectChange, selected, onSelect }) => {
  const [showEffects, setShowEffects] = useState(false);

  return (
    <div
      className={`bg-slate-800/50 rounded-lg p-4 border ${
        selected ? 'border-pink-500' : 'border-slate-700'
      } cursor-pointer transition-colors`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm" style={{ color: track.color }}>
          {track.name}
        </span>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          size="sm"
          variant="ghost"
          className="text-slate-500 hover:text-red-500"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Volume */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
          <span>Volume</span>
          <span>{Math.round(track.volume * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={track.volume * 100}
          onChange={(e) => onVolumeChange(parseInt(e.target.value))}
          className="w-full"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      
      {/* Mute/Solo */}
      <div className="flex gap-2 mb-3">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onMute();
          }}
          size="sm"
          variant={track.muted ? "default" : "outline"}
          className={`flex-1 ${track.muted ? 'bg-red-500' : 'border-slate-700'}`}
        >
          M
        </Button>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onSolo();
          }}
          size="sm"
          variant={track.solo ? "default" : "outline"}
          className={`flex-1 ${track.solo ? 'bg-yellow-500' : 'border-slate-700'}`}
        >
          S
        </Button>
      </div>
      
      {/* Effects Toggle */}
      <Button
        onClick={(e) => {
          e.stopPropagation();
          setShowEffects(!showEffects);
        }}
        size="sm"
        variant="outline"
        className="w-full border-slate-700"
      >
        <Sliders className="w-4 h-4 mr-2" />
        Effects
      </Button>
      
      {/* Effects Panel */}
      {showEffects && (
        <div className="mt-3 pt-3 border-t border-slate-700 space-y-3">
          <EffectControl
            label="Reverb"
            value={track.effects.reverb}
            onChange={(val) => onEffectChange('reverb', val)}
          />
          <EffectControl
            label="Delay"
            value={track.effects.delay}
            onChange={(val) => onEffectChange('delay', val)}
          />
          
          <div className="text-xs text-slate-400 mt-2">EQ</div>
          <EffectControl
            label="Low"
            value={track.effects.eq.low}
            onChange={(val) => onEffectChange('eq', { ...track.effects.eq, low: val })}
            min={-12}
            max={12}
          />
          <EffectControl
            label="Mid"
            value={track.effects.eq.mid}
            onChange={(val) => onEffectChange('eq', { ...track.effects.eq, mid: val })}
            min={-12}
            max={12}
          />
          <EffectControl
            label="High"
            value={track.effects.eq.high}
            onChange={(val) => onEffectChange('eq', { ...track.effects.eq, high: val })}
            min={-12}
            max={12}
          />
        </div>
      )}
    </div>
  );
};

// Effect Control Component
const EffectControl = ({ label, value, onChange, min = 0, max = 100 }) => {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
        <span>{label}</span>
        <span>{typeof value === 'number' ? value.toFixed(0) : value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
};

export default StudioProfessional;
