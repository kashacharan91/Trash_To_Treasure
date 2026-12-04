import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';

export default function Certificate() {
  const { user } = useAuthStore();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    if (!user?.id) {
      setError('Sign in to view your certificate.');
      setLoading(false);
      return () => {
        active = false;
      };
    }

    apiClient.get(`/users/${user.id}/certificate`)
      .then(({ data }) => {
        if (active) setCertificate(data);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.error || 'Could not load your certificate.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <Layout>
      <Head>
        <title>Collection Achievement Certificate | Trash To Treasure</title>
      </Head>
      <div className="mx-auto max-w-4xl py-8">
        {loading && <p className="text-center text-gray-500">Loading collection record...</p>}
        {!loading && error && (
          <div className="rounded-2xl bg-gray-50 p-8 text-center">
            <p className="font-semibold text-gray-700">{error}</p>
            <Link href="/rewards" className="mt-4 inline-block font-bold text-emerald-700">
              Back to Rewards
            </Link>
          </div>
        )}
        {!loading && certificate && (
          <>
            <article className="certificate rounded-3xl border-8 border-emerald-700 bg-white p-8 text-center shadow-xl sm:p-14">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-700">Trash To Treasure</p>
              <div className="my-6 text-5xl">♻️</div>
              <h1 className="text-4xl font-black text-gray-900 sm:text-5xl">Certificate of Achievement</h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
                This recognizes
              </p>
              <p className="mt-2 text-3xl font-bold text-emerald-800">{certificate.name}</p>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
                for logging plastic collection details on Trash To Treasure. Figures are based on user-reported weights and do not certify independent verification or recycling outcomes.
              </p>
              <div className="my-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50 p-5">
                  <p className="text-3xl font-black text-emerald-800">{certificate.verifiedPlasticKg} kg</p>
                  <p className="mt-1 text-sm font-semibold text-gray-600">Plastic reported</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-5">
                  <p className="text-3xl font-black text-emerald-800">{certificate.verifiedCollections}</p>
                  <p className="mt-1 text-sm font-semibold text-gray-600">Auto-approved reports</p>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-4 border-t border-gray-200 pt-5 text-left text-sm text-gray-500 sm:flex-row">
                <p>Certificate ID: {certificate.certificateId}</p>
                <p>Issued: {new Date(certificate.issuedAt).toLocaleDateString()}</p>
              </div>
              <p className="mt-6 text-xs text-gray-500">{certificate.status}</p>
            </article>
            <div className="no-print mt-6 flex justify-center gap-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700"
              >
                Print / Save as PDF
              </button>
              <Link href="/rewards" className="rounded-xl bg-gray-100 px-6 py-3 font-bold text-gray-700">
                Back to Rewards
              </Link>
            </div>
          </>
        )}
      </div>
      <style jsx global>{`
        @media print {
          body * { visibility: hidden !important; }
          .certificate, .certificate * { visibility: visible !important; }
          .certificate {
            position: absolute;
            inset: 0;
            width: 100%;
            border-radius: 0;
            box-shadow: none;
          }
          .no-print { display: none !important; }
        }
      `}</style>
    </Layout>
  );
}
