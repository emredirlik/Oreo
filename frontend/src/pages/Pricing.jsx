import React, { useState, useEffect } from 'react';
import { Check, Zap, Crown, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../hooks/use-toast';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Pricing = () => {
  const [plans, setPlans] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const userId = 'guest_user';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plansRes, subRes] = await Promise.all([
        axios.get(`${API_URL}/api/subscription/plans`),
        axios.get(`${API_URL}/api/subscription/user/${userId}`)
      ]);
      
      setPlans(plansRes.data.plans);
      setCurrentSubscription(subRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load pricing data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planId) => {
    try {
      const response = await axios.post(
        `${API_URL}/api/subscription/user/${userId}/upgrade`,
        { plan: planId }
      );
      
      setCurrentSubscription(response.data);
      
      toast({
        title: '🎉 Plan Upgraded!',
        description: `You are now on the ${plans[planId].name} plan`,
        duration: 5000
      });
    } catch (error) {
      console.error('Upgrade failed:', error);
      toast({
        title: 'Upgrade failed',
        description: 'Please try again',
        variant: 'destructive'
      });
    }
  };

  const planConfigs = {
    free: {
      icon: Sparkles,
      color: 'from-slate-500 to-slate-600',
      borderColor: 'border-slate-700',
      popular: false
    },
    pro: {
      icon: Zap,
      color: 'from-pink-500 to-orange-500',
      borderColor: 'border-pink-500',
      popular: true
    },
    premium: {
      icon: Crown,
      color: 'from-purple-500 to-pink-500',
      borderColor: 'border-purple-500',
      popular: false
    }
  };

  if (loading || !plans) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="px-8 py-12">
        {/* Header */}
        <div className="max-w-4xl mx-auto text-center mb-12 animate-fade-in-down">
          <h1 className="text-5xl font-bold text-white mb-4">
            Doğru Planı Seçin
          </h1>
          <p className="text-xl text-slate-400">
            Müzik üretim fabrikası size tam olarak ihtiyacınız olanı sunar
          </p>
          
          {currentSubscription && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-full border border-slate-700">
              <TrendingUp className="w-4 h-4 text-pink-400" />
              <span className="text-sm text-white">
                Current Plan: <strong>{currentSubscription.planDetails.name}</strong>
              </span>
              {currentSubscription.plan !== 'free' && (
                <span className="text-xs text-slate-400">
                  • {currentSubscription.songsUsedThisMonth}/{currentSubscription.planDetails.songsPerMonth === -1 ? '∞' : currentSubscription.planDetails.songsPerMonth} songs used
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-8">
          {Object.entries(plans).map(([planId, plan], index) => {
            const config = planConfigs[planId];
            const Icon = config.icon;
            const isCurrentPlan = currentSubscription?.plan === planId;
            
            return (
              <div
                key={planId}
                className={`relative bg-slate-800/50 rounded-2xl p-8 border-2 transition-all duration-300 hover-lift animate-fade-in-up ${
                  config.popular ? 'border-pink-500 scale-105' : config.borderColor
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {config.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="px-4 py-1 bg-gradient-to-r from-pink-500 to-orange-500 text-white text-sm font-bold rounded-full">
                      EN POPÜLER
                    </span>
                  </div>
                )}

                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center mb-6`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-slate-400">/ay</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleUpgrade(planId)}
                  disabled={isCurrentPlan}
                  className={`w-full py-6 text-lg ${
                    isCurrentPlan
                      ? 'bg-slate-700 cursor-not-allowed'
                      : config.popular
                      ? 'bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600'
                      : 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800'
                  }`}
                >
                  {isCurrentPlan ? 'Mevcut Plan' : plan.price === 0 ? 'Başlat' : 'Yükselt'}
                </Button>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mt-20 animate-fade-in-up animation-delay-300">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Sık Sorulan Sorular
          </h2>
          <div className="space-y-4">
            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">
                Planımı istediğim zaman değiştirebilir miyim?
              </h3>
              <p className="text-slate-400">
                Evet! Planınızı istediğiniz zaman yükseltebilir veya düşürebilirsiniz. Değişiklikler anında geçerli olur.
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">
                Aylık limit biterse ne olur?
              </h3>
              <p className="text-slate-400">
                Free ve Pro planlarda aylık şarkı limitiniz biterse, bir sonraki ay başlangıcını bekleyebilir veya planınızı yükseltebilirsiniz.
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">
                Premium planda gerçekten sınırsız mı?
              </h3>
              <p className="text-slate-400">
                Evet! Premium planda aylık şarkı üretimi tamamen sınırsızdır. Üretim hızı ve tüm özellikler size açıktır.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
