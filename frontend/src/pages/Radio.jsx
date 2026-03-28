import React, { useState, useEffect } from 'react';
import { Radio as RadioIcon, Play, SkipForward, Volume2 } from 'lucide-react';
import { mockExploreSongs } from '../mockData';

const Radio = ({ setCurrentSong }) => {
  const [currentStation, setCurrentStation] = useState('pop');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(mockExploreSongs[0]);

  const stations = [
    { id: 'pop', name: 'Pop Hits', gradient: 'from-pink-500 to-rose-500' },
    { id: 'electronic', name: 'Electronic Vibes', gradient: 'from-purple-500 to-indigo-500' },
    { id: 'rock', name: 'Rock Classics', gradient: 'from-orange-500 to-red-500' },
    { id: 'chill', name: 'Chill & Relax', gradient: 'from-teal-500 to-cyan-500' },
    { id: 'jazz', name: 'Jazz Lounge', gradient: 'from-amber-500 to-yellow-500' },
    { id: 'hiphop', name: 'Hip Hop', gradient: 'from-violet-500 to-purple-500' }
  ];

  const handlePlay = () => {
    setIsPlaying(true);
    setCurrentSong(currentTrack);
  };

  const handleSkip = () => {
    const randomIndex = Math.floor(Math.random() * mockExploreSongs.length);
    const newTrack = mockExploreSongs[randomIndex];
    setCurrentTrack(newTrack);
    setCurrentSong(newTrack);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6">
            <RadioIcon className="w-4 h-4 text-pink-400" />
            <span className="text-sm text-slate-300">24/7 Music Streaming</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent">Radio</span> Stations
          </h1>
          <p className="text-lg text-slate-400">Discover endless music tailored to your taste</p>
        </div>

        {/* Stations Grid */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          {stations.map((station) => (
            <button
              key={station.id}
              onClick={() => setCurrentStation(station.id)}
              className={`group relative p-8 rounded-2xl overflow-hidden transition-all duration-300 ${
                currentStation === station.id
                  ? 'ring-2 ring-pink-500 scale-105'
                  : 'hover:scale-105'
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${station.gradient} opacity-80 group-hover:opacity-100 transition-opacity`} />
              <div className="relative z-10">
                <RadioIcon className="w-12 h-12 text-white mb-4 mx-auto" />
                <h3 className="text-xl font-bold text-white">{station.name}</h3>
                {currentStation === station.id && isPlaying && (
                  <div className="mt-4 flex items-center justify-center gap-1">
                    <div className="w-1 h-4 bg-white rounded-full animate-pulse" />
                    <div className="w-1 h-6 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <div className="w-1 h-8 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                    <div className="w-1 h-6 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
                    <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.8s' }} />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Now Playing */}
        <div className="max-w-3xl mx-auto bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
          <h2 className="text-white font-semibold mb-6 flex items-center gap-2">
            <RadioIcon className="w-5 h-5 text-pink-400" />
            Now Playing
          </h2>
          <div className="flex items-center gap-6">
            <img
              src={currentTrack.imageUrl}
              alt={currentTrack.title}
              className="w-32 h-32 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-white mb-2">{currentTrack.title}</h3>
              <p className="text-slate-400 mb-1">by {currentTrack.artist}</p>
              <p className="text-sm text-slate-500">{currentTrack.style}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handlePlay}
                className="w-16 h-16 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
              >
                <Play className="w-8 h-8 text-white ml-1" fill="white" />
              </button>
              <button
                onClick={handleSkip}
                className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center hover:bg-slate-600 transition-colors"
              >
                <SkipForward className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Radio;
