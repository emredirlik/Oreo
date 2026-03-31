import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Bell, Shield, CreditCard, LogOut } from 'lucide-react';
import { Button } from '../components/ui/button';

const Settings = () => {
  const navigate = useNavigate();
  const settingSections = [
    {
      title: 'Account',
      icon: User,
      items: [
        { label: 'Email', value: 'user@example.com', editable: true },
        { label: 'Username', value: 'musicmaker', editable: true },
        { label: 'Password', value: '••••••••', editable: true }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        { label: 'Email notifications', type: 'toggle', value: true },
        { label: 'Song completion alerts', type: 'toggle', value: true },
        { label: 'Community updates', type: 'toggle', value: false }
      ]
    },
    {
      title: 'Privacy',
      icon: Shield,
      items: [
        { label: 'Public profile', type: 'toggle', value: true },
        { label: 'Show in explore', type: 'toggle', value: true },
        { label: 'Allow comments', type: 'toggle', value: true }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
            <p className="text-slate-400">Manage your account and preferences</p>
          </div>

          {/* Settings Sections */}
          <div className="space-y-6">
            {settingSections.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <Icon className="w-6 h-6 text-pink-400" />
                    <h2 className="text-xl font-bold text-white">{section.title}</h2>
                  </div>
                  <div className="space-y-4">
                    {section.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between py-3 border-b border-slate-700 last:border-0">
                        <span className="text-slate-300">{item.label}</span>
                        {item.type === 'toggle' ? (
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked={item.value} className="sr-only peer" />
                            <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-orange-500"></div>
                          </label>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{item.value}</span>
                            {item.editable && (
                              <Button variant="ghost" size="sm" className="text-pink-400 hover:text-pink-300">
                                Edit
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Subscription */}
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Subscription</h2>
              </div>
              <div className="bg-gradient-to-r from-pink-500/10 to-orange-500/10 border border-pink-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold mb-1">Free Plan</h3>
                    <p className="text-sm text-slate-400">Limited songs per month</p>
                  </div>
                  <Button className="bg-gradient-to-r from-pink-500 to-orange-500 hover:scale-105 transition-transform"
                    onClick={() => navigate('/pricing')}>
                    Upgrade to Pro
                  </Button>
                </div>
                <div className="text-sm text-slate-400">
                  <p>• 10 songs per month</p>
                  <p>• Basic quality audio</p>
                  <p>• Community features</p>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-slate-800/50 rounded-2xl p-8 border border-red-900/50">
              <h2 className="text-xl font-bold text-red-400 mb-4">Danger Zone</h2>
              <div className="space-y-3">
                <Button variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
                <Button variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10">
                  Delete Account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
