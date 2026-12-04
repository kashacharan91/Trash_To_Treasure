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
  const [centerLoading, setCenterLoading] = useState(false);
  const [centers, setCenters] = useState([]);
  const [centerError, setCenterError] = useState('');
  const [centerSource, setCenterSource] = useState('');
  const [centerDataUpdatedAt, setCenterDataUpdatedAt] = useState(null);

  const searchCenters = async (e) => {
    e.preventDefault();
    if (!formData.location.trim()) {
      setCenterError('Enter an Indian city to search.');
      return;
    }

    setCenterLoading(true);
    setCenterError('');
    setCenters([]);
    setCenterSource('');
    setCenterDataUpdatedAt(null);
    try {
      const { data } = await apiClient.get('/centers/nearby', {
        params: { city: formData.location.trim() },
        timeout: 45000,
      });
      setCenters(data.centers || []);
      setCenterSource(data.attribution || 'OpenStreetMap contributors');
      setCenterDataUpdatedAt(data.dataUpdatedAt);
    } catch (error) {
      setCenterError(
        error.response?.data?.error ||
        (error.code === 'ECONNABORTED'
          ? 'Location search timed out.'
          : 'Could not load recycling locations. Please try again.')
      );
    } finally {
      setCenterLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await apiClient.post('/plastic/submit', formData);
      toast.success(data.message || 'Collection auto-approved.');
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
          <p className="text-gray-500 text-lg">Report your plastic collection details and earn points immediately.</p>
        </div>

        <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-emerald-100/50 border border-emerald-50 relative overflow-hidden">
          <div className="mb-8 rounded-2xl border border-sky-100 bg-sky-50 p-5">
            <h2 className="font-bold text-sky-900">Find a real recycling location</h2>
            <p className="mt-1 text-sm text-sky-800">
              Search OpenStreetMap data by Indian city. Confirm directly that it accepts plastic; search is optional.
            </p>
            <form onSubmit={searchCenters} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, for example Pune"
                maxLength={100}
                className="min-w-0 flex-1 rounded-xl border border-sky-200 bg-white px-4 py-3 text-gray-700"
                aria-label="Search recycling locations by city"
              />
              <button
                type="submit"
                disabled={centerLoading}
                className="rounded-xl bg-sky-700 px-5 py-3 font-bold text-white disabled:opacity-50"
              >
                {centerLoading ? 'Searching...' : 'Find locations'}
              </button>
            </form>
            {centerError && (
              <div role="alert" className="mt-3 text-sm text-red-700">
                <p>{centerError}</p>
                <p className="mt-1 text-sky-800">
                  You can still submit your collection using the city entered below.
                </p>
              </div>
            )}
            {!centerLoading && centers.length === 0 && centerSource && (
              <p className="mt-3 text-sm text-gray-600">No mapped recycling locations found near this city.</p>
            )}
            {centers.length > 0 && (
              <div className="mt-4 space-y-3">
                {centers.map((center) => (
                  <article key={center.id} className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <h3 className="font-bold text-gray-900">{center.name}</h3>
                        {center.address && <p className="mt-1 text-sm text-gray-600">{center.address}</p>}
                        <p className="mt-1 text-xs text-gray-500">
                          {center.plasticAccepted
                            ? 'OpenStreetMap indicates plastic is accepted.'
                            : 'Plastic acceptance is not specified; contact the location.'}
                        </p>
                        {center.openingHours && <p className="mt-1 text-xs text-gray-500">Hours: {center.openingHours}</p>}
                      </div>
                      <a
                        href={center.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 font-semibold text-emerald-700 underline"
                      >
                        View map
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {centerSource && (
              <p className="mt-4 text-xs text-gray-500">
                Source: {centerSource}
                {centerDataUpdatedAt ? ` (map data: ${centerDataUpdatedAt})` : ''}. Locations are community-mapped and may be incomplete or out of date.{' '}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
                  About OpenStreetMap data
                </a>
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                <span>Collection Details</span>
              </h3>
              <p className="text-sm text-gray-500">
                Entries are automatically approved and points are credited using the weight you report. Collection details are not independently verified.
              </p>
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
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Collection City</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                maxLength={100}
                placeholder="City where you collected the plastic"
                className="w-full rounded-2xl bg-gray-50 px-6 py-4 font-medium text-gray-700"
                required
              />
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
