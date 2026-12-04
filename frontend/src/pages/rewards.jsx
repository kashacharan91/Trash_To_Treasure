import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';
import { useRealTimeProfile } from '../hooks/useRealTimeData';

const tabs = ['payouts', 'badges', 'certificates'];

export default function Rewards() {
  const [activeTab, setActiveTab] = useState('payouts');
  const [badges, setBadges] = useState([]);
  const [pointsPerRupee, setPointsPerRupee] = useState(10);
  const [payoutMessage, setPayoutMessage] = useState('Loading payout availability...');
  const { user } = useAuthStore();

  useRealTimeProfile(5000);

  useEffect(() => {
    let active = true;

    async function loadTab() {
      try {
        if (activeTab === 'payouts') {
          const { data } = await apiClient.get('/rewards');
          if (active) {
            setPointsPerRupee(data.pointsPerRupee);
            setPayoutMessage(data.message);
          }
        } else if (activeTab === 'badges' && user?.id) {
          const { data } = await apiClient.get(`/users/${user.id}/badges`);
          if (active) setBadges(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (active && activeTab === 'payouts') {
          setPayoutMessage(error.response?.data?.error || 'Could not load payout availability.');
        }
      }
    }

    loadTab();
    return () => {
      active = false;
    };
  }, [activeTab, user?.id]);

  return (
    <Layout>
      <div className="space-y-10 pb-20">
        <header className="space-y-4 text-center">
          <h1 className="text-4xl font-black text-gray-900">Rewards & Achievements</h1>
          <p className="text-lg text-gray-500">New reports are automatically approved from self-reported details. Reported weights are not independently checked, even when points or achievements are awarded.</p>
          <div className="inline-flex items-center gap-3 rounded-2xl bg-emerald-500 px-8 py-4 text-white shadow-lg">
            <span className="text-2xl">⭐</span>
            <span className="text-2xl font-black">{user?.current_points || 0} points</span>
          </div>
        </header>

        <div className="mx-auto flex max-w-2xl rounded-2xl border border-gray-100 bg-gray-50 p-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 rounded-xl py-3 text-sm font-bold capitalize ${
                activeTab === tab ? 'bg-white text-emerald-700 shadow' : 'text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'payouts' && (
          <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center">
            <div className="text-4xl">₹</div>
            <h2 className="mt-3 text-2xl font-black text-gray-900">Cash payouts</h2>
            <p className="mt-2 text-gray-600">
              Current conversion: <strong>{pointsPerRupee} points = ₹1</strong>. Your balance is not cash until a payout is completed.
            </p>
            <p className="mt-4 rounded-xl bg-white p-4 text-sm text-amber-900">{payoutMessage}</p>
            <button
              type="button"
              disabled
              className="mt-6 cursor-not-allowed rounded-xl bg-gray-300 px-6 py-3 font-bold text-white"
            >
              Payouts unavailable
            </button>
          </section>
        )}

        {activeTab === 'badges' && (
          <section className="mx-auto max-w-3xl">
            {badges.length ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {badges.map((badge) => (
                  <article key={badge.id || badge.badge_type} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="text-3xl">{badge.icon_url || '🏅'}</div>
                    <h2 className="mt-3 text-lg font-black text-gray-900">{badge.badge_name}</h2>
                    <p className="mt-1 text-sm text-gray-500">{badge.description}</p>
                    <p className="mt-3 text-xs font-semibold text-emerald-700">Earned from approved reports</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl bg-gray-50 p-8 text-center text-gray-600">
                No badges earned yet. Badges unlock from your self-reported collection entries.
              </p>
            )}
          </section>
        )}

        {activeTab === 'certificates' && (
          <section className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <div className="text-4xl">📜</div>
            <h2 className="mt-3 text-2xl font-black text-gray-900">Collection achievement certificate</h2>
            <p className="mt-2 text-gray-600">
              Create a printable achievement certificate from your collection records. Figures are based on self-reported details and do not certify recycling outcomes or independent verification.
            </p>
            <Link
              href="/certificate"
              className="mt-6 inline-flex rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700"
            >
              View certificate
            </Link>
          </section>
        )}
      </div>
    </Layout>
  );
}
