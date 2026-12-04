import React, { useCallback, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';

export default function AdminCollections() {
  const { user } = useAuthStore();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState(null);

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await apiClient.get('/admin/collections/pending');
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load pending collections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') fetchSubmissions();
    else setLoading(false);
  }, [fetchSubmissions, user?.role]);

  const review = async (submission, status) => {
    const action = status === 'verified' ? 'verify' : 'reject';
    if (!window.confirm(`Are you sure you want to ${action} this collection?`)) return;

    setReviewingId(submission.id);
    try {
      const { data } = await apiClient.post(`/plastic/${submission.id}/review`, { status });
      setSubmissions((current) => current.filter((entry) => entry.id !== submission.id));
      toast.success(
        status === 'verified'
          ? `Verified. ${data.pointsAwarded} points credited.`
          : 'Collection rejected; no points were credited.'
      );
    } catch (requestError) {
      toast.error(requestError.response?.data?.error || 'Could not review this collection.');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Collection Review</h1>
            <p className="mt-2 text-gray-500">Review any pending legacy entries. New collection reports are auto-approved based on self-reported details.</p>
          </div>
          {user?.role === 'admin' && (
            <button onClick={fetchSubmissions} className="rounded-xl bg-gray-100 px-5 py-3 font-bold text-gray-700">
              Refresh
            </button>
          )}
        </header>

        {user?.role !== 'admin' && (
          <p className="rounded-2xl bg-amber-50 p-6 text-center font-semibold text-amber-900">
            This page is available only to an administrator.
          </p>
        )}
        {user?.role === 'admin' && error && (
          <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-800">{error}</p>
        )}
        {user?.role === 'admin' && loading && (
          <p className="py-12 text-center text-gray-500">Loading pending collections...</p>
        )}
        {user?.role === 'admin' && !loading && !error && submissions.length === 0 && (
          <p className="rounded-2xl bg-gray-50 p-8 text-center text-gray-600">No collections are waiting for review.</p>
        )}
        {user?.role === 'admin' && !loading && submissions.map((submission) => (
          <article key={submission.id} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-5 md:flex-row">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {[submission.first_name, submission.last_name].filter(Boolean).join(' ') || submission.email}
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  {submission.weight_kg} kg · {submission.plastic_type} · {submission.city}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Submitted {new Date(submission.submitted_at).toLocaleString()}
                </p>
                <p className="mt-2 break-all text-xs text-gray-400">Submission ID: {submission.id}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  disabled={reviewingId === submission.id}
                  onClick={() => review(submission, 'rejected')}
                  className="rounded-xl border border-red-200 px-4 py-3 font-bold text-red-700 disabled:opacity-50"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={reviewingId === submission.id}
                  onClick={() => review(submission, 'verified')}
                  className="rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white disabled:opacity-50"
                >
                  {reviewingId === submission.id ? 'Saving...' : 'Verify & award points'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Layout>
  );
}
