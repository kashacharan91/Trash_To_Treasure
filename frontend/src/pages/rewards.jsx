import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { AnimatedCounter, LivePulse } from '../components/LiveWidgets';
import { useRealTimeProfile } from '../hooks/useRealTimeData';



export default function Rewards() {
  const [activeTab, setActiveTab] = useState('coupons');
  const { user, updateProfile } = useAuthStore();
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Real-time profile sync every 5 seconds
  useRealTimeProfile(5000);


  useEffect(() => {
    fetchRewards();
    syncUserInfo();
  }, [activeTab]);

  const syncUserInfo = async () => {
    if (!user?.id) return;
    try {
      const { data } = await apiClient.get(`/users/${user.id}`);
      updateProfile(data);
    } catch (error) {
      console.error('Failed to sync user info:', error);
    }
  };

  const fetchRewards = async () => {
    try {
      setLoading(true);
      if (activeTab === 'badges') {
        const { data } = await apiClient.get(`/users/${user?.id}/badges`);
        setRewards(data.map(b => ({
          id: b.id,
          title: b.badge_name,
          category: 'badges',
          icon: b.icon_url || '🏅',
          unlocked: true,
          description: b.description
        })));
      } else {
        const { data } = await apiClient.get('/rewards');
        // Filter based on activeTab if backend doesn't
        setRewards(Array.isArray(data) ? data : [
          { id: 1, title: 'Coffee Shop - 20% Off', points: '200', category: 'coupons', icon: '☕' },
          { id: 2, title: 'Grocery Store - $5 Off', points: '350', category: 'coupons', icon: '🛒' },
          { id: 3, title: 'Eco Store - 30% Off', points: '500', category: 'coupons', icon: '🌿' },
          { id: 4, title: 'Restaurant - Free Meal', points: '1000', category: 'coupons', icon: '🍽️' },
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (rewardId) => {
    try {
      await apiClient.post('/rewards/redeem', { rewardId });
      toast.success('Reward redeemed successfully! Check your email for details.');
      // Refresh data
      fetchRewards();
      syncUserInfo();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Redemption failed.');
    }
  };

  const filtered = rewards.filter(r => r.category === activeTab);


  return (
    <Layout>
      <div className="space-y-12 animate-fade-in pb-20">
        <div className="text-center space-y-6">
          <h1 className="text-5xl font-black text-gray-900 tracking-tight">Rewards Center</h1>
          <p className="text-gray-500 text-xl font-medium">Redeem your hard-earned points for exciting rewards!</p>
          
          <div className="inline-flex items-center space-x-3 bg-emerald-500 px-10 py-4 rounded-3xl text-white shadow-xl shadow-emerald-200">
             <span className="text-2xl">⭐</span>
             <span className="text-2xl font-black">
               <AnimatedCounter value={user?.current_points || 0} /> Points
             </span>
          </div>
          <div className="mt-3">
            <LivePulse active label="Live balance" />
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-2xl mx-auto flex p-2 bg-gray-50 rounded-3xl border border-gray-100 mb-12">
          {['coupons', 'badges', 'certificates'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-sm font-bold rounded-2xl transition-all capitalize ${
                activeTab === tab 
                  ? 'bg-white text-emerald-600 shadow-md ring-1 ring-gray-100' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((item) => (
            <div key={item.id} className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all flex items-center justify-between relative overflow-hidden">
               {item.unlocked === false && <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center font-bold text-gray-400 uppercase tracking-widest">Locked 🔒</div>}
               
               <div className="flex items-center space-x-6">
                  <div className="h-16 w-16 bg-gray-50 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                     {item.icon}
                  </div>
                  <div className="space-y-1">
                     <h3 className="text-lg font-black text-gray-800">{item.title}</h3>
                     <p className="text-xs text-gray-400 font-medium">Valid at participating stores</p>
                     {item.points && (
                       <p className="text-sm font-black text-emerald-600 mt-2 bg-emerald-50 inline-block px-3 py-1 rounded-full">{item.points} points</p>
                     )}
                  </div>
               </div>
                {item.points && (
                 <button 
                  onClick={() => handleRedeem(item.id)}
                  className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100">
                    Redeem
                 </button>
                )}
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400 font-medium">
             Coming soon! We're adding more {activeTab} every week.
          </div>
        )}
      </div>
    </Layout>
  );
}
