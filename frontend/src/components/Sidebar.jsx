import React from 'react';
import { Home, Music, Library, Radio, Compass, User, Settings, Plus, Layers, Sparkles, Globe, Users, Film, DollarSign, LogOut, Shield } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { toast } from '../hooks/use-toast';
import LanguageSelector from './LanguageSelector';
import CreditDisplay from './CreditDisplay';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: t('auth.logoutSuccess'),
        description: t('auth.logoutSuccess'),
      });
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const menuItems = [
    { icon: Home, label: t('nav.home'), path: '/' },
    { icon: Plus, label: t('nav.create'), path: '/create' },
    { icon: Layers, label: t('nav.studio'), path: '/studio' },
    { icon: Users, label: t('nav.artists'), path: '/artists', badge: 'DNA' },
    { icon: Sparkles, label: t('nav.aiTools'), path: '/ai-tools' },
    { icon: Film, label: t('nav.videoToSong'), path: '/video-to-song', badge: 'NEW' },
    { icon: Globe, label: t('nav.videoCreator'), path: '/video-creator' },
    { icon: Globe, label: t('nav.distribution'), path: '/distribution' },
    { icon: Library, label: t('nav.library'), path: '/library' },
    { icon: Compass, label: t('nav.explore'), path: '/explore' },
    { icon: Radio, label: t('nav.radio'), path: '/radio' },
    { icon: DollarSign, label: t('nav.pricing'), path: '/pricing', badge: 'PRO' },
    ...(user?.role === 'admin' ? [{ icon: Shield, label: t('nav.admin'), path: '/admin', badge: 'ADMIN' }] : []),
    { icon: User, label: t('nav.profile'), path: '/profile' },
    { icon: Settings, label: t('nav.settings'), path: '/settings' }
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
            <Music className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">SUNO</h1>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500/20 to-orange-500/20 text-white border border-pink-500/30 scale-105'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50 hover:scale-105'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
              {item.badge && (
                <span className="ml-auto text-[10px] bg-gradient-to-r from-pink-500 to-purple-500 text-white px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <LanguageSelector />
        
        {user ? (
          <>
            <CreditDisplay />
            
            <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 rounded-xl mt-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-400">{user?.email || ''}</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-red-500/10 hover:border hover:border-red-500/30 transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">{t('common.logout')}</span>
            </button>
          </>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-semibold transition-all duration-200"
          >
            <User className="w-5 h-5" />
            <span>{t('common.login')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
