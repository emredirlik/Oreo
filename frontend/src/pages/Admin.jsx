import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Users, Music, DollarSign, TrendingUp, Shield, Trash2, Edit } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/stats`, { withCredentials: true }),
        axios.get(`${API_URL}/api/admin/users?limit=100`, { withCredentials: true })
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
    } catch (error) {
      console.error('Failed to load admin data:', error);
      toast({
        title: 'Hata',
        description: 'Admin verileri yüklenemedi',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId, blocked) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/users/${userId}/block`,
        { blocked },
        { withCredentials: true }
      );
      
      toast({
        title: '✅ Başarılı',
        description: `Kullanıcı ${blocked ? 'engellendi' : 'engeli kaldırıldı'}`,
      });
      
      loadData();
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'İşlem başarısız',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return;
    
    try {
      await axios.delete(
        `${API_URL}/api/admin/users/${userId}`,
        { withCredentials: true }
      );
      
      toast({
        title: '✅ Silindi',
        description: 'Kullanıcı ve tüm verileri silindi',
      });
      
      loadData();
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Silme işlemi başarısız',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Panel</h1>
          <p className="text-slate-400">Kullanıcı ve sistem yönetimi</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Toplam Kullanıcı</p>
                <p className="text-2xl font-bold text-white">{stats?.users?.total || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Pro Kullanıcı</p>
                <p className="text-2xl font-bold text-white">{stats?.users?.pro || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Toplam Şarkı</p>
                <p className="text-2xl font-bold text-white">{stats?.content?.songs || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Aylık Gelir</p>
                <p className="text-2xl font-bold text-white">${stats?.revenue?.monthly || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-2xl font-bold text-white">Kullanıcılar</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-900/50">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-slate-300">Email</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-300">İsim</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-300">Plan</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-300">Kredi</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-300">Kayıt</th>
                  <th className="text-right p-4 text-sm font-semibold text-slate-300">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id || u.email} className="border-t border-slate-700 hover:bg-slate-700/30">
                    <td className="p-4 text-sm text-slate-300">{u.email}</td>
                    <td className="p-4 text-sm text-slate-300">{u.name || '-'}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        u.subscription?.plan === 'premium' ? 'bg-purple-500/20 text-purple-300' :
                        u.subscription?.plan === 'pro' ? 'bg-pink-500/20 text-pink-300' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {u.subscription?.plan || 'free'}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-300">
                      {u.subscription ? `${u.subscription.creditsUsed || 0}/${u.subscription.creditsTotal || 0}` : '-'}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('tr-TR') : '-'}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          onClick={() => handleBlockUser(u.id || u.email, !u.blocked)}
                          size="sm"
                          variant="outline"
                          className={u.blocked ? 'border-green-500 text-green-500' : 'border-yellow-500 text-yellow-500'}
                        >
                          <Shield className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDeleteUser(u.id || u.email)}
                          size="sm"
                          variant="outline"
                          className="border-red-500 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
