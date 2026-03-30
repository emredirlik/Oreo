import React, { useState } from 'react';
import {
  Music2, Calendar, TrendingUp, DollarSign, Globe, Upload, CheckCircle2,
  Clock, BarChart3, Users, Play, Eye, Heart, Share2, Settings, X, Image as ImageIcon
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from '../hooks/use-toast';

const Distribution = () => {
  const [activeTab, setActiveTab] = useState('new-release');

  const platforms = [
    { id: 'spotify', name: 'Spotify', icon: '🎵', color: 'from-green-500 to-emerald-500' },
    { id: 'appleMusic', name: 'Apple Music', icon: '🍎', color: 'from-red-500 to-pink-500' },
    { id: 'youtubeMusic', name: 'YouTube Music', icon: '▶️', color: 'from-red-600 to-orange-500' },
    { id: 'amazonMusic', name: 'Amazon Music', icon: '🔷', color: 'from-blue-500 to-cyan-500' },
  ];

  const releases = [
    {
      id: 1,
      title: 'Summer Vibes',
      artist: 'You',
      status: 'live',
      releaseDate: '2025-03-15',
      platforms: ['spotify', 'appleMusic', 'youtubeMusic'],
      stats: {
        streams: 15420,
        saves: 892,
        shares: 234,
        revenue: 124.50
      },
      albumArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop'
    },
    {
      id: 2,
      title: 'Midnight Dreams',
      artist: 'You',
      status: 'pending',
      releaseDate: '2025-04-01',
      platforms: ['spotify', 'appleMusic'],
      albumArt: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Globe className="w-10 h-10 text-pink-400" />
                Distribution
              </h1>
              <p className="text-lg text-slate-400">Release your music to streaming platforms worldwide</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">$124.50</p>
              <p className="text-sm text-slate-400">Total Revenue</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 bg-slate-800/50 mb-8">
            <TabsTrigger value="new-release">New Release</TabsTrigger>
            <TabsTrigger value="my-releases">My Releases</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* New Release Tab */}
          <TabsContent value="new-release">
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 text-center">
              <Upload className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Release Your Music</h3>
              <p className="text-slate-400 mb-6">Distribute to Spotify, Apple Music, YouTube Music & more</p>
              <Button className="bg-gradient-to-r from-pink-500 to-orange-500">
                <Upload className="w-4 h-4 mr-2" />
                Start New Release
              </Button>
            </div>
          </TabsContent>

          {/* My Releases Tab */}
          <TabsContent value="my-releases">
            <div className="grid grid-cols-3 gap-6">
              {releases.map((release) => (
                <div key={release.id} className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700">
                  <img src={release.albumArt} alt={release.title} className="w-full aspect-square object-cover" />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-white mb-1">{release.title}</h3>
                    <p className="text-sm text-slate-400 mb-3">{release.artist}</p>
                    <div className="flex gap-2 mb-4">
                      {release.platforms.map((p) => {
                        const platform = platforms.find(pl => pl.id === p);
                        return <span key={p} className="text-lg">{platform?.icon}</span>;
                      })}
                    </div>
                    {release.stats && (
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-900 rounded-lg p-2">
                          <Play className="w-3 h-3 text-slate-400 mb-1" />
                          <p className="text-white font-semibold">{release.stats.streams.toLocaleString()}</p>
                          <p className="text-slate-400">Streams</p>
                        </div>
                        <div className="bg-slate-900 rounded-lg p-2">
                          <DollarSign className="w-3 h-3 text-green-400 mb-1" />
                          <p className="text-white font-semibold">${release.stats.revenue}</p>
                          <p className="text-slate-400">Revenue</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-4 gap-6 mb-8">
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <Play className="w-8 h-8 text-pink-400" />
                  <span className="text-2xl font-bold text-white">45.2K</span>
                </div>
                <p className="text-sm text-slate-400">Total Streams</p>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-8 h-8 text-orange-400" />
                  <span className="text-2xl font-bold text-white">12.8K</span>
                </div>
                <p className="text-sm text-slate-400">Listeners</p>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <Heart className="w-8 h-8 text-red-400" />
                  <span className="text-2xl font-bold text-white">3.4K</span>
                </div>
                <p className="text-sm text-slate-400">Saves</p>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <DollarSign className="w-8 h-8 text-green-400" />
                  <span className="text-2xl font-bold text-white">$387</span>
                </div>
                <p className="text-sm text-slate-400">Total Earnings</p>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-6">Streams Over Time</h3>
              <div className="h-64 flex items-end justify-between gap-2">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-pink-500 to-orange-500 rounded-t-lg hover:opacity-80 transition-opacity cursor-pointer"
                    style={{ height: `${30 + Math.random() * 70}%` }}
                  />
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Distribution;
