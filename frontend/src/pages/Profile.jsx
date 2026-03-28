import React from 'react';
import { Music, Award, TrendingUp, Heart } from 'lucide-react';

const Profile = () => {
  const stats = [
    { label: 'Songs Created', value: '23', icon: Music, color: 'from-pink-500 to-rose-500' },
    { label: 'Total Plays', value: '12.5K', icon: TrendingUp, color: 'from-orange-500 to-amber-500' },
    { label: 'Total Likes', value: '892', icon: Heart, color: 'from-purple-500 to-pink-500' },
    { label: 'Achievements', value: '7', icon: Award, color: 'from-cyan-500 to-blue-500' }
  ];

  const achievements = [
    { name: 'First Song', description: 'Created your first song', unlocked: true },
    { name: 'Popular Creator', description: 'Reached 1K plays', unlocked: true },
    { name: 'Prolific Artist', description: 'Created 20 songs', unlocked: true },
    { name: 'Community Favorite', description: 'Got 500 likes', unlocked: true },
    { name: 'Genre Explorer', description: 'Created songs in 5 genres', unlocked: false },
    { name: 'Viral Hit', description: 'Get 10K plays on one song', unlocked: false }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Profile Header */}
          <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700 mb-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-500 flex items-center justify-center">
                <span className="text-4xl font-bold text-white">GM</span>
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white mb-2">Guest User</h1>
                <p className="text-slate-400 mb-3">Music Creator • Member since March 2025</p>
                <div className="flex items-center gap-3">
                  <span className="px-4 py-1.5 bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/30 rounded-full text-sm text-pink-400 font-medium">
                    Free Plan
                  </span>
                </div>
              </div>
              <button className="px-6 py-3 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold rounded-xl hover:scale-105 transition-transform">
                Edit Profile
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 hover:border-pink-500/50 transition-all duration-300"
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

          {/* Achievements */}
          <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-pink-400" />
              Achievements
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.name}
                  className={`p-4 rounded-xl border transition-all duration-300 ${
                    achievement.unlocked
                      ? 'bg-gradient-to-r from-pink-500/10 to-orange-500/10 border-pink-500/30'
                      : 'bg-slate-700/30 border-slate-600 opacity-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        achievement.unlocked
                          ? 'bg-gradient-to-br from-pink-500 to-orange-500'
                          : 'bg-slate-600'
                      }`}
                    >
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold mb-1">{achievement.name}</h3>
                      <p className="text-sm text-slate-400">{achievement.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
