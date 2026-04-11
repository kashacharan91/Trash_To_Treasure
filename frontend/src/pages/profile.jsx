import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    city: '',
    bio: '', // Added bio to match screenshot
  });
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total_points: 0,
    plastic_kg: 0,
    collections: 0
  });

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        city: user.city || '',
        bio: user.bio || '',
      });
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      // First try to use the updated user profile from the database
      const { data: profileData } = await apiClient.get(`/users/${user.id}`);
      
      setStats({
        total_points: profileData.total_points_earned || user.total_points_earned || 0,
        plastic_kg: parseFloat(profileData.total_plastic_kg) || parseFloat(user.total_plastic_kg) || 0,
        collections: profileData.submissions_count || user.submissions_count || 0
      });
      
      // Update store so it is fresh across other pages
      if (profileData) {
        setUser({ ...user, ...profileData });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await apiClient.put(`/users/${user.id}`, formData);
      setUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-10 animate-fade-in">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Your Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm text-center space-y-4">
              <div className="h-24 w-24 bg-emerald-100 rounded-full mx-auto flex items-center justify-center text-3xl shadow-inner">
                👤
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900">{user?.first_name} {user?.last_name}</h2>
                <p className="text-sm text-gray-400 font-medium">{user?.email}</p>
              </div>
              <div className="inline-block px-4 py-1.5 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-emerald-100">
                Level 1
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
               <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-amber-50 rounded-xl flex items-center justify-center text-lg">⭐</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400">Total Points</p>
                    <p className="text-lg font-black text-gray-900">{stats.total_points}</p>
                  </div>
               </div>
               <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-lg">♻️</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400">Plastic Collected</p>
                    <p className="text-lg font-black text-gray-900">{stats.plastic_kg} kg</p>
                  </div>
               </div>
               <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-lg">📦</div>
                  <div>
                    <p className="text-xs font-bold text-gray-400">Collections Made</p>
                    <p className="text-lg font-black text-gray-900">{stats.collections}</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          <div className="md:col-span-2 bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <h3 className="text-2xl font-black text-gray-900 mb-8">Edit Profile</h3>
            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">First Name</label>
                  <input
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Last Name</label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Bio</label>
                <textarea
                  rows="4"
                  placeholder="Tell us about your eco journey..."
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black text-lg hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-100 disabled:opacity-50 flex items-center space-x-2"
              >
                <span>💾</span>
                <span>{loading ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
