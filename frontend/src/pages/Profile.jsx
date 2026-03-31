import React, { useState, useEffect } from 'react';
import { Music, Award, TrendingUp, Heart, Edit, Save, X, Twitter, Instagram, Youtube, Music2 } from 'lucide-react';
import { socialAPI, songsAPI } from '../services/api';
import { toast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';

const Profile = () => {
  const userId = 'guest_user'; // In production, get from auth
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userSongs, setUserSongs] = useState([]);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    username: '',
    bio: '',
    avatar: '',
    socialLinks: {
      twitter: '',
      instagram: '',
      youtube: '',
      spotify: ''
    }
  });

  useEffect(() => {
    loadProfile();
    loadUserSongs();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await socialAPI.getProfile(userId);
      setProfile(data);
      setEditForm({
        username: data.username,
        bio: data.bio,
        avatar: data.avatar,
        socialLinks: data.socialLinks
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUserSongs = async () => {
    try {
      const songs = await songsAPI.getAll();
      setUserSongs(songs);
    } catch (error) {
      console.error('Failed to load songs:', error);
    }
  };

  const handleSave = async () => {
    try {
      const updated = await socialAPI.updateProfile(userId, editForm);
      setProfile(updated);
      setIsEditing(false);
      toast({
        title: '✅ Profile Updated',
        description: 'Your profile has been saved successfully'
      });
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive'
      });
    }
  };

  const stats = [
    { label: 'Songs Created', value: userSongs.length.toString(), icon: Music, color: 'from-pink-500 to-rose-500' },
    { label: 'Total Plays', value: '0', icon: TrendingUp, color: 'from-orange-500 to-amber-500' },
    { label: 'Total Likes', value: profile?.totalLikes || '0', icon: Heart, color: 'from-purple-500 to-pink-500' },
    { label: 'Achievements', value: '0', icon: Award, color: 'from-cyan-500 to-blue-500' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Profile Header */}
          <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 mb-8 animate-fade-in-down hover-lift">
            <div className="flex items-start gap-6">
              <div className="relative">
                <img
                  src={profile?.avatar || 'https://ui-avatars.com/api/?name=Guest&background=ec4899&color=fff&size=200'}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full ring-4 ring-pink-500/30"
                />
                {isEditing && (
                  <button className="absolute -bottom-2 -right-2 p-2 bg-pink-500 rounded-full text-white hover:bg-pink-600 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editForm.username}
                      onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:border-pink-500"
                      placeholder="Username"
                    />
                    <textarea
                      value={editForm.bio}
                      onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:border-pink-500 resize-none"
                      placeholder="Bio..."
                      rows="3"
                    />
                    
                    {/* Social Links */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <Twitter className="w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={editForm.socialLinks.twitter}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            socialLinks: {...editForm.socialLinks, twitter: e.target.value}
                          })}
                          className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white outline-none focus:border-pink-500"
                          placeholder="Twitter username"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Instagram className="w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={editForm.socialLinks.instagram}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            socialLinks: {...editForm.socialLinks, instagram: e.target.value}
                          })}
                          className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white outline-none focus:border-pink-500"
                          placeholder="Instagram username"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Youtube className="w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={editForm.socialLinks.youtube}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            socialLinks: {...editForm.socialLinks, youtube: e.target.value}
                          })}
                          className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white outline-none focus:border-pink-500"
                          placeholder="YouTube channel"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Music2 className="w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={editForm.socialLinks.spotify}
                          onChange={(e) => setEditForm({
                            ...editForm,
                            socialLinks: {...editForm.socialLinks, spotify: e.target.value}
                          })}
                          className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white outline-none focus:border-pink-500"
                          placeholder="Spotify artist"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="text-3xl font-bold text-white mb-2">{profile?.username}</h1>
                    <p className="text-slate-400 mb-3">
                      {profile?.bio || 'Music Creator • Sanal Sanatçı'}
                    </p>
                    
                    {/* Social Links Display */}
                    {(profile?.socialLinks?.twitter || profile?.socialLinks?.instagram || profile?.socialLinks?.youtube || profile?.socialLinks?.spotify) && (
                      <div className="flex items-center gap-3 mb-3">
                        {profile.socialLinks.twitter && (
                          <a href={`https://twitter.com/${profile.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                            <Twitter className="w-5 h-5" />
                          </a>
                        )}
                        {profile.socialLinks.instagram && (
                          <a href={`https://instagram.com/${profile.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-pink-400 transition-colors">
                            <Instagram className="w-5 h-5" />
                          </a>
                        )}
                        {profile.socialLinks.youtube && (
                          <a href={`https://youtube.com/${profile.socialLinks.youtube}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-red-400 transition-colors">
                            <Youtube className="w-5 h-5" />
                          </a>
                        )}
                        {profile.socialLinks.spotify && (
                          <a href={`https://open.spotify.com/artist/${profile.socialLinks.spotify}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-green-400 transition-colors">
                            <Music2 className="w-5 h-5" />
                          </a>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3">
                      <span className="px-4 py-1.5 bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 rounded-full text-sm text-pink-400 font-medium">
                        Free Plan
                      </span>
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button
                      onClick={handleSave}
                      className="bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 button-ripple"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Kaydet
                    </Button>
                    <Button
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({
                          username: profile.username,
                          bio: profile.bio,
                          avatar: profile.avatar,
                          socialLinks: profile.socialLinks
                        });
                      }}
                      variant="outline"
                      className="border-slate-700 text-white hover:bg-slate-800"
                    >
                      <X className="w-4 h-4 mr-2" />
                      İptal
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 hover:scale-105 transition-all button-ripple"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Düzenle
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-pink-500/50 transition-all duration-300 hover-lift animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                  <p className="text-sm text-slate-400">{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* My Songs */}
          <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 animate-fade-in-up animation-delay-300">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Music className="w-6 h-6 text-pink-400" />
              Şarkılarım ({userSongs.length})
            </h2>
            
            {userSongs.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {userSongs.slice(0, 6).map((song, index) => (
                  <div
                    key={song.id}
                    className="p-4 bg-slate-700/30 rounded-xl border border-slate-600 hover:border-pink-500/50 transition-all hover-lift animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <h3 className="text-white font-semibold mb-1">{song.title}</h3>
                    <p className="text-sm text-slate-400">{song.style || 'AI Generated'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">Henüz şarkı oluşturmadınız</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
