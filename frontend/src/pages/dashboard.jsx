import React, { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '../lib/store';
import Layout from '../components/Layout';
import apiClient from '../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { AnimatedCounter, LivePulse, MiniSparkline, ProgressRing } from '../components/LiveWidgets';
import { useRealTimeProfile } from '../hooks/useRealTimeData';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sparklineData, setSparklineData] = useState({
    points: [0],
    plastic: [0],
    energy: [0],
    water: [0],
  });

  // Real-time profile sync every 8 seconds
  const { syncing } = useRealTimeProfile(8000);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      const statsRes = await apiClient.get(`/users/${user.id}/stats`);
      const s = statsRes.data;

      setStats({
        points: user?.total_points_earned || user?.current_points || 0,
        plastic: parseFloat(user?.total_plastic_kg) || parseFloat(s.total_plastic_kg) || 0,
        energy: parseFloat(s.energy_saved_kwh) || 0,
        water: parseFloat(s.water_saved_liters) || 0,
        co2: parseFloat(s.co2_saved_kg) || 0,
        trees: parseFloat(s.trees_saved) || 0,
      });

      // Accumulate sparkline data (keep last 12 points)
      setSparklineData(prev => ({
        points: [...prev.points, user?.total_points_earned || 0].slice(-12),
        plastic: [...prev.plastic, parseFloat(s.total_plastic_kg) || 0].slice(-12),
        energy: [...prev.energy, parseFloat(s.energy_saved_kwh) || 0].slice(-12),
        water: [...prev.water, parseFloat(s.water_saved_liters) || 0].slice(-12),
      }));

      // Fetch transactions
      const transRes = await apiClient.get(`/users/${user.id}/transactions?limit=8`);
      const transactions = Array.isArray(transRes.data) ? transRes.data : [];
      setActivity(transactions.map(t => ({
        title: t.description || (t.transaction_type === 'credit' ? 'Points Earned' : 'Points Redeemed'),
        location: t.reference_type || 'Trash-To-Treasure',
        time: formatDistanceToNow(new Date(t.timestamp), { addSuffix: true }),
        points: (t.transaction_type === 'credit' ? '+' : '-') + t.points_transacted,
        type: t.transaction_type,
      })));

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Initial fetch + polling every 5 seconds
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Calculate level info
  const currentPoints = stats?.points || 0;
  const currentLevel = Math.floor(currentPoints / 500) + 1;
  const pointsInLevel = currentPoints % 500;
  const levelProgress = (pointsInLevel / 500) * 100;
  const pointsToNext = 500 - pointsInLevel;

  const levelNames = ['Seedling', 'Eco Starter', 'Eco Warrior', 'Eco Guardian', 'Eco Champion', 'Planet Hero'];
  const levelEmojis = ['🌱', '🌿', '🌳', '🏔️', '🌍', '🦸'];

  const statCards = stats ? [
    { label: 'Total Points', value: stats.points, icon: '⭐', color: 'bg-amber-50 text-amber-600', border: 'border-amber-100', sparkline: sparklineData.points, sparkColor: '#f59e0b' },
    { label: 'Plastic Collected', value: stats.plastic, icon: '♻️', suffix: ' kg', decimals: 1, color: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-100', sparkline: sparklineData.plastic, sparkColor: '#10b981' },
    { label: 'Energy Saved', value: stats.energy, icon: '⚡', suffix: ' kWh', decimals: 1, color: 'bg-blue-50 text-blue-600', border: 'border-blue-100', sparkline: sparklineData.energy, sparkColor: '#3b82f6' },
    { label: 'Water Saved', value: stats.water, icon: '💧', suffix: ' L', color: 'bg-purple-50 text-purple-600', border: 'border-purple-100', sparkline: sparklineData.water, sparkColor: '#8b5cf6' },
  ] : [];

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32 space-y-6 animate-pulse">
          <div className="h-16 w-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-3xl animate-bounce">♻️</div>
          <p className="text-gray-400 font-bold text-lg">Loading your dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-10">
        {/* Header with Live Status */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between space-y-4 md:space-y-0">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Welcome back, {user?.first_name || 'Eco Warrior'}! 🌱
            </h1>
            <p className="text-gray-500 text-lg">Track your live progress and environmental impact.</p>
          </div>
          <div className="flex items-center space-x-4">
            <LivePulse active={!syncing} label={syncing ? 'Syncing' : 'Live'} />
            {lastUpdated && (
              <span className="text-[10px] text-gray-300 font-medium">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        {/* Live Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className={`bg-white p-6 rounded-[2rem] border ${stat.border} shadow-sm hover:shadow-xl hover:scale-[1.03] transition-all duration-300 group cursor-default`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`h-12 w-12 ${stat.color} rounded-2xl flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <MiniSparkline data={stat.sparkline} color={stat.sparkColor} height={32} width={80} />
              </div>
              <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-black text-gray-900">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix || ''}
                  decimals={stat.decimals || 0}
                />
              </p>
            </div>
          ))}
        </div>

        {/* Environmental Impact Bar */}
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-[2rem] p-6 md:p-8 text-white shadow-xl shadow-emerald-200/30">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="space-y-1">
              <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest">🌍 Your Environmental Impact</p>
              <h3 className="text-2xl font-black">You're making a real difference!</h3>
            </div>
            <div className="flex space-x-6 md:space-x-10">
              <div className="text-center">
                <p className="text-3xl font-black">
                  <AnimatedCounter value={stats?.co2 || 0} decimals={1} />
                </p>
                <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-widest">kg CO₂ Saved</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-black">
                  <AnimatedCounter value={stats?.trees || 0} decimals={3} />
                </p>
                <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-widest">Trees Saved</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-black">
                  <AnimatedCounter value={stats?.plastic || 0} decimals={1} />
                </p>
                <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-widest">kg Recycled</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Level Progress Card */}
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm space-y-8">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <h3 className="text-xl font-black text-gray-900">Level Progress</h3>
                <LivePulse />
              </div>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider">
                Level {currentLevel}
              </span>
            </div>

            {/* Level Progress Bar */}
            <div className="space-y-4">
              <div className="flex justify-between text-sm font-bold text-gray-400">
                <span>Level {currentLevel}</span>
                <span>Level {currentLevel + 1}</span>
              </div>
              <div className="h-5 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100 p-1">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 rounded-full shadow-lg shadow-emerald-200/50 transition-all duration-1000 ease-out relative"
                  style={{ width: `${levelProgress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-pulse rounded-full" />
                </div>
              </div>
              <p className="text-center text-sm font-medium text-gray-500">
                <AnimatedCounter value={pointsToNext} /> <span className="text-emerald-600 font-bold">points</span> to next level
              </p>
            </div>

            {/* Level Badges */}
            <div className="grid grid-cols-4 md:grid-cols-6 gap-3 pt-2">
              {levelNames.map((name, i) => {
                const isActive = i + 1 === currentLevel;
                const isCompleted = i + 1 < currentLevel;
                const isLocked = i + 1 > currentLevel;
                return (
                  <div key={name} className={`text-center space-y-1 transition-all ${isLocked ? 'opacity-30 grayscale' : ''}`}>
                    <div className={`px-3 py-3 rounded-2xl text-xl mx-auto w-14 h-14 flex items-center justify-center ${
                      isActive ? 'bg-emerald-100 border-2 border-emerald-500 shadow-lg shadow-emerald-100 scale-110' :
                      isCompleted ? 'bg-emerald-50' : 'bg-gray-50'
                    }`}>
                      {levelEmojis[i]}
                    </div>
                    <p className={`text-[9px] font-bold ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}>{name}</p>
                  </div>
                );
              })}
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-50">
              <div className="text-center p-4 bg-gray-50 rounded-2xl hover:bg-emerald-50 transition-colors cursor-default">
                <p className="text-2xl font-black text-gray-900">
                  <AnimatedCounter value={user?.submissions_count || 0} />
                </p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Collections</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl hover:bg-amber-50 transition-colors cursor-default">
                <p className="text-2xl font-black text-gray-900">
                  <AnimatedCounter value={currentLevel} />
                </p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Level</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-colors cursor-default relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <ProgressRing progress={levelProgress} size={28} strokeWidth={3} />
                </div>
                <p className="text-2xl font-black text-gray-900">
                  <AnimatedCounter value={Math.round(levelProgress)} suffix="%" />
                </p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Progress</p>
              </div>
            </div>
          </div>

          {/* Live Activity Feed */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900">Live Activity</h3>
              <LivePulse active label="Real-time" />
            </div>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 scrollbar-thin">
              {activity.length === 0 && (
                <div className="text-center py-10 text-gray-300">
                  <p className="text-4xl mb-3">📭</p>
                  <p className="font-bold text-sm">No activity yet</p>
                  <p className="text-xs">Start collecting to see your history!</p>
                </div>
              )}
              {activity.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between group cursor-pointer p-3 rounded-2xl hover:bg-gray-50 transition-all duration-200"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex space-x-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg transition-all 
                      ${item.type === 'credit' ? 'bg-emerald-50 group-hover:bg-emerald-100' : 'bg-red-50 group-hover:bg-red-100'}`}>
                      {item.title.includes('Badge') || item.title.includes('Unlocked') ? '🏅' :
                       item.type === 'credit' ? '📦' : '🎁'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-gray-800 truncate">{item.title}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{item.location} · {item.time}</p>
                    </div>
                  </div>
                  <div className={`text-xs font-black px-2.5 py-1 rounded-lg whitespace-nowrap ml-2
                    ${item.type === 'credit' ? 'text-emerald-600 bg-emerald-50' : 'text-red-500 bg-red-50'}`}>
                    {item.points}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={fetchDashboardData}
              className="w-full py-4 text-sm font-bold text-gray-400 hover:text-emerald-600 transition-colors bg-gray-50 hover:bg-emerald-50 rounded-2xl border border-dashed border-gray-200 hover:border-emerald-200 flex items-center justify-center space-x-2"
            >
              <span>🔄</span>
              <span>Refresh Now</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
