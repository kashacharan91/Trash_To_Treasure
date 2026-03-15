import React, { useState } from 'react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

export default function Collect() {
  const [formData, setFormData] = useState({
    plastic_type: 'PET',
    weight: '',
    location: '',
  });
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/plastic/submit', formData);
      toast.success('Collection logged successfully!');
      setFormData({ plastic_type: 'PET', weight: '', location: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to log collection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-10 animate-fade-in-up">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Log Your Collection</h1>
          <p className="text-gray-500 text-lg">Upload your plastic collection details and earn points instantly.</p>
        </div>

        <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-emerald-100/50 border border-emerald-50 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8">
             <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-2xl">📸</div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                <span>Collection Details</span>
              </h3>
              <p className="text-sm text-gray-400">Fill in the details below. More accurate information = more points!</p>
            </div>

            {/* Drag & Drop Upload Placeholder */}
            <div 
              className={`relative group border-2 border-dashed rounded-3xl p-12 transition-all cursor-pointer flex flex-col items-center justify-center
                ${dragActive ? 'border-emerald-500 bg-emerald-50/50' : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50/50'}`}
              onDragEnter={() => setDragActive(true)}
              onDragLeave={() => setDragActive(false)}
              onDrop={() => setDragActive(false)}
            >
              <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                📤
              </div>
              <p className="text-gray-600 font-bold mb-2 text-center text-lg">Click to upload or drag and drop</p>
              <p className="text-gray-400 text-sm">PNG, JPG up to 10MB</p>
              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Plastic Type</label>
                <select 
                  value={formData.plastic_type}
                  onChange={(e) => setFormData({...formData, plastic_type: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                >
                  <option value="PET">PET (Bottles, Jars)</option>
                  <option value="HDPE">HDPE (Milk jugs, Shampoos)</option>
                  <option value="LDPE">LDPE (Bags, Wraps)</option>
                  <option value="PP">PP (Tupperware, Caps)</option>
                  <option value="Mixed">Mixed Plastic</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Estimated Weight (kg)</label>
                <input 
                  type="number"
                  step="0.1"
                  placeholder="e.g. 2.5"
                  value={formData.weight}
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-xl hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50 hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Submitting...' : 'Complete Log ♻️'}
            </button>
          </form>
        </div>

        <div className="bg-amber-50 rounded-3xl p-8 border border-amber-100 flex items-start space-x-4">
          <div className="text-2xl mt-1">💡</div>
          <div>
            <h4 className="font-bold text-amber-900 mb-1">Eco Tip</h4>
            <p className="text-amber-800/80 text-sm leading-relaxed">
              Please ensure all plastic is cleaned and dried before logging. Contaminated plastic cannot be recycled and may result in fewer points.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
