import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import apiClient from '../lib/api';
import { LivePulse, AnimatedCounter } from '../components/LiveWidgets';



export default function Leaderboard() {
  const [topThree, setTopThree] = useState([]);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = useCallback(async () => {
    try {
      if (topThree.length === 0) setLoading(true);
      const { data } = await apiClient.get('/gamification/leaderboard');
      const sortedData = Array.isArray(data) ? data : [
        { name: 'Sarah Green', points: '5420', collected: '135.5', initials: 'SG' },
        { name: 'Mike Ocean', points: '4890', collected: '122.0', initials: 'MO' },
        { name: 'Emma Earth', points: '4560', collected: '114.0', initials: 'EE' },
        { name: 'Leo Leaf', points: '4200', collected: '105.0', initials: 'LL' },
        { name: 'Aria Air', points: '3850', collected: '96.2', initials: 'AA' },
        { name: 'River Flow', points: '3500', collected: '87.5', initials: 'RF' },
        { name: 'Solar Sun', points: '3100', collected: '77.5', initials: 'SS' },
      ];
      
      setTopThree(sortedData.slice(0, 3).map((u, i) => ({ ...u, rank: i + 1 })));
      setOthers(sortedData.slice(3));
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  if (loading || topThree.length < 3) return <Layout><div className="py-20 text-center">Loading Leaderboard...</div></Layout>;


  return (
    <Layout>
      <div className="space-y-16 animate-fade-in pb-20">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black text-gray-900 tracking-tight">Community Leaderboard</h1>
          <p className="text-gray-500 text-xl font-medium">See how you rank among fellow eco-warriors in your community.</p>
          <div className="flex justify-center"><LivePulse active label="Updates every 10s" /></div>
        </div>

        {/* Podium */}
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-end justify-center space-y-10 md:space-y-0 md:space-x-4 pt-20">
          {/* Second Place */}
          <div className="flex-1 w-full order-2 md:order-1">
            <div className="flex flex-col items-center">
              <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center text-xl font-black text-gray-600 mb-4 border-4 border-white shadow-xl relative">
                 {topThree[1].initials}
                 <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl">🥈</div>
              </div>
              <p className="font-bold text-gray-900 mb-1">{topThree[1].name}</p>
              <p className="text-emerald-600 font-extrabold text-lg mb-6">{topThree[1].points}</p>
              <div className="w-full h-32 bg-gray-50 rounded-t-[2.5rem] border-t border-gray-100 flex items-center justify-center text-gray-400 font-black text-4xl">2</div>
            </div>
          </div>

          {/* First Place */}
          <div className="flex-1 w-full order-1 md:order-2">
            <div className="flex flex-col items-center">
               <div className="h-28 w-28 bg-emerald-500 rounded-full flex items-center justify-center text-3xl font-black text-white mb-6 border-8 border-emerald-50 shadow-2xl relative scale-110">
                 {topThree[0].initials}
                 <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-5xl animate-bounce">👑</div>
              </div>
              <p className="font-extrabold text-xl text-gray-900 mb-1">{topThree[0].name}</p>
              <p className="text-emerald-600 font-black text-2xl mb-8">{topThree[0].points}</p>
              <div className="w-full h-44 bg-white rounded-t-[3rem] border-t-2 border-emerald-500 shadow-2xl relative z-10 flex items-center justify-center text-emerald-500 font-black text-6xl">1</div>
            </div>
          </div>

          {/* Third Place */}
          <div className="flex-1 w-full order-3">
            <div className="flex flex-col items-center">
              <div className="h-20 w-20 bg-amber-50 rounded-full flex items-center justify-center text-xl font-black text-amber-600 mb-4 border-4 border-white shadow-xl relative">
                 {topThree[2].initials}
                 <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl">🥉</div>
              </div>
              <p className="font-bold text-gray-900 mb-1">{topThree[2].name}</p>
              <p className="text-emerald-600 font-extrabold text-lg mb-6">{topThree[2].points}</p>
              <div className="w-full h-24 bg-amber-50 rounded-t-[2rem] border-t border-amber-100 flex items-center justify-center text-amber-400 font-black text-4xl">3</div>
            </div>
          </div>
        </div>

        {/* Rankings List */}
        <div className="max-w-4xl mx-auto bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center">
             <h3 className="text-xl font-black text-gray-900">Full Rankings</h3>
             <div className="flex space-x-2">
                <span className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-bold text-gray-400 uppercase tracking-widest">Global</span>
                <span className="px-4 py-2 bg-emerald-50 rounded-xl text-xs font-bold text-emerald-600 uppercase tracking-widest">Local</span>
             </div>
          </div>
          
          <div className="divide-y divide-gray-50">
            {[...topThree, ...others].map((user, i) => (
              <div key={user.name} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                 <div className="flex items-center space-x-4">
                    <div className="w-8 text-sm font-black text-gray-300">#{i + 1}</div>
                    <div className="h-10 w-10 bg-gray-100 rounded-xl flex items-center justify-center text-xs font-bold text-gray-500">
                       {user.initials}
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-800">{user.name}</p>
                      <p className="text-[10px] text-gray-400 font-medium">🍃 {user.collected}kg collected</p>
                    </div>
                 </div>
                 <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-black text-gray-900">{user.points}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">points</p>
                    </div>
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] ${i < 3 ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                       {i < 3 ? '↗️' : '➖'}
                    </div>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
