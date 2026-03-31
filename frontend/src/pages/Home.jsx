import React, { useState, useEffect } from 'react';
import { 
  Music, Play, Clock, Sparkles, TrendingUp, Users, Film, Globe,
  Heart, Star, BarChart3, Zap, Mic, Wand2, Radio, Award
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { songsAPI, artistsAPI, distributionAPI, socialAPI } from '../services/api';
import { Button } from '../components/ui/button';

const Home = ({ setCurrentSong }) => {
  const navigate = useNavigate();
  const [recentSongs, setRecentSongs] = useState([]);
  const [stats, setStats] = useState({
    totalSongs: 0,
    totalArtists: 0,
    totalReleases: 0,
    totalFavorites: 0
  });
  const [loading, setLoading] = useState(true);
  const userId = 'guest_user';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [songs, artists, releases, favorites] = await Promise.all([
        songsAPI.getAll(),
        artistsAPI.getAll(),
        distributionAPI.getAllReleases(),
        socialAPI.getFavorites(userId)
      ]);

      setRecentSongs(songs.slice(0, 6));
      setStats({
        totalSongs: songs.length,
        totalArtists: artists.length,
        totalReleases: releases.length,
        totalFavorites: favorites.length
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = (song) => {
    setCurrentSong(song);
  };

  const features = [
    {
      icon: Users,
      title: 'Sanal Sanatçı DNA',
      description: 'Benzersiz müzikal kimliğe sahip AI sanatçılar oluştur',
      color: 'from-pink-500 to-rose-500',
      path: '/artists'
    },
    {
      icon: Film,
      title: 'Video to Song',
      description: 'Video yükle, AI otomatik soundtrack oluştursun',
      color: 'from-purple-500 to-pink-500',
      path: '/video-to-song',
      badge: 'NEW'
    },
    {
      icon: Sparkles,
      title: 'Mood Mapping',
      description: 'Ruh haline göre müzik üret',
      color: 'from-blue-500 to-cyan-500',
      path: '/create'
    },
    {
      icon: Wand2,
      title: 'AI Pazarlama',
      description: 'Viral stratejiler ve hashtag önerileri',
      color: 'from-orange-500 to-amber-500',
      path: '/create'
    },
    {
      icon: Globe,
      title: 'Distribution',
      description: '6 platformda müziğini yayınla',
      color: 'from-green-500 to-emerald-500',
      path: '/distribution'
    },
    {
      icon: Mic,
      title: 'Studio (DAW)',
      description: 'Profesyonel kayıt ve düzenleme',
      color: 'from-indigo-500 to-purple-500',
      path: '/studio'
    }
  ];

  const quickActions = [
    { icon: Music, label: 'Şarkı Oluştur', path: '/create', color: 'from-pink-500 to-orange-500' },
    { icon: Film, label: 'Video to Song', path: '/video-to-song', color: 'from-purple-500 to-pink-500' },
    { icon: Users, label: 'Sanatçı Oluştur', path: '/artists', color: 'from-blue-500 to-cyan-500' },
    { icon: Globe, label: 'Distribution', path: '/distribution', color: 'from-green-500 to-emerald-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section - Müzik Fabrikası */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-500/10" />
        <div className="relative px-8 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12 animate-fade-in-down">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 mb-6">
                <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
                <span className="text-sm text-slate-300">AI-Powered Müzik Fabrikası</span>
              </div>
              <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
                Müzik Üretim
                <br />
                <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 bg-clip-text text-transparent animate-gradient">
                  Fabrikası
                </span>
              </h1>
              <p className="text-xl text-slate-400 mb-8">
                15+ AI özelliği ile profesyonel müzik üret, dağıt ve para kazan
              </p>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-4 gap-6 mb-12">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover-lift animate-fade-in-up">
                <div className="flex items-center gap-3 mb-2">
                  <Music className="w-6 h-6 text-pink-400" />
                  <span className="text-sm text-slate-400">Toplam Şarkı</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalSongs}</p>
              </div>
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover-lift animate-fade-in-up animation-delay-100">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-6 h-6 text-purple-400" />
                  <span className="text-sm text-slate-400">Sanatçılar</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalArtists}</p>
              </div>
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover-lift animate-fade-in-up animation-delay-200">
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-6 h-6 text-blue-400" />
                  <span className="text-sm text-slate-400">Yayınlar</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalReleases}</p>
              </div>
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover-lift animate-fade-in-up animation-delay-300">
                <div className="flex items-center gap-3 mb-2">
                  <Star className="w-6 h-6 text-yellow-400" />
                  <span className="text-sm text-slate-400">Favoriler</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalFavorites}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-4 gap-4 animate-fade-in-up animation-delay-400">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => navigate(action.path)}
                    className={`p-6 rounded-2xl bg-gradient-to-r ${action.color} hover:scale-105 transition-all duration-300 button-ripple`}
                  >
                    <Icon className="w-8 h-8 text-white mb-2 mx-auto" />
                    <p className="text-white font-semibold text-sm">{action.label}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <div className="px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 animate-slide-in-left">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-pink-400" />
              Özellikler
            </h2>
            <p className="text-slate-400">Müzik üretiminde yeni nesil AI araçları</p>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  onClick={() => navigate(feature.path)}
                  className="group bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-pink-500/50 transition-all cursor-pointer hover-lift animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    {feature.badge && (
                      <span className="absolute top-0 right-0 px-2 py-1 bg-pink-500 text-white text-xs font-bold rounded-full">
                        {feature.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>

          {/* Recent Creations */}
          <div className="mb-8 animate-slide-in-left">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                  <Clock className="w-8 h-8 text-pink-400" />
                  Son Üretimler
                </h2>
                <p className="text-slate-400">En son oluşturulan şarkılar</p>
              </div>
              <Button
                onClick={() => navigate('/library')}
                className="bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600"
              >
                Tümünü Gör
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {recentSongs.map((song, index) => (
              <div
                key={song.id}
                className="group bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-700 hover:border-pink-500/50 transition-all cursor-pointer hover-lift animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => handlePlaySong(song)}
              >
                <div className="relative">
                  <img
                    src={song.imageUrl}
                    alt={song.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlaySong(song);
                    }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                  >
                    <Play className="w-6 h-6 text-white ml-1" fill="white" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-1 line-clamp-1">{song.title}</h3>
                  <p className="text-sm text-slate-400">{song.style}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Mobile App Download Section */}
      <div className="max-w-7xl mx-auto px-8 py-16">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-12 border border-slate-700 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-4">
              📱 Mobil Uygulamayı İndir
            </h2>
            <p className="text-lg text-slate-300 mb-8">
              iOS ve Android için optimize edilmiş uygulamamızla her yerden müzik üretin
            </p>
            
            <div className="flex justify-center gap-4 mb-6">
              {/* App Store Button */}
              <a
                href="#"
                className="flex items-center gap-3 px-6 py-4 bg-black hover:bg-gray-900 rounded-xl transition-colors"
              >
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="white">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                <div className="text-left">
                  <div className="text-xs text-white/70">Download on the</div>
                  <div className="text-xl font-semibold text-white">App Store</div>
                </div>
              </a>
              
              {/* Google Play Button */}
              <a
                href="#"
                className="flex items-center gap-3 px-6 py-4 bg-black hover:bg-gray-900 rounded-xl transition-colors"
              >
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="white">
                  <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                </svg>
                <div className="text-left">
                  <div className="text-xs text-white/70">GET IT ON</div>
                  <div className="text-xl font-semibold text-white">Google Play</div>
                </div>
              </a>
            </div>
            
            <p className="text-sm text-slate-400">
              veya PWA olarak masaüstüne ekleyin ✨
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
