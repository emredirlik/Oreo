import React, { useEffect, useState } from 'react';
import { Zap, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const CreditDisplay = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [credits, setCredits] = useState({ used: 0, total: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadCredits();
    }
  }, [user]);

  const loadCredits = async () => {
    try {
      const { data } = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/subscription/user/${user.id}`,
        { withCredentials: true }
      );
      setCredits({
        used: data.creditsUsed || 0,
        total: data.creditsTotal || 10
      });
    } catch (error) {
      console.error('Failed to load credits:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || loading) {
    return null;
  }

  const percentage = (credits.used / credits.total) * 100;
  const isLow = percentage > 80;
  const isMedium = percentage > 50 && percentage <= 80;

  return (
    <button
      onClick={() => navigate('/pricing')}
      className="w-full px-4 py-3 bg-slate-800/50 hover:bg-slate-700/50 rounded-xl border border-slate-700 hover:border-pink-500/50 transition-all cursor-pointer group"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Zap className={`w-4 h-4 ${isLow ? 'text-red-400' : isMedium ? 'text-yellow-400' : 'text-green-400'}`} />
          <span className="text-sm font-semibold text-white">Kredi</span>
        </div>
        <span className="text-xs text-slate-400 group-hover:text-pink-400 transition-colors">
          Yükselt →
        </span>
      </div>
      
      <div className="flex items-center justify-between mb-2">
        <span className="text-xl font-bold text-white">
          {credits.used}/{credits.total}
        </span>
        <span className={`text-xs font-semibold ${isLow ? 'text-red-400' : isMedium ? 'text-yellow-400' : 'text-green-400'}`}>
          {Math.round(percentage)}%
        </span>
      </div>
      
      <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            isLow ? 'bg-gradient-to-r from-red-500 to-orange-500' :
            isMedium ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
            'bg-gradient-to-r from-green-500 to-emerald-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {isLow && (
        <div className="mt-2 flex items-center gap-1 text-xs text-red-400">
          <TrendingUp className="w-3 h-3" />
          <span>Krediniz bitiyor!</span>
        </div>
      )}
    </button>
  );
};

export default CreditDisplay;
