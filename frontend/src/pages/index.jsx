import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '../lib/store';
import Layout from '../components/Layout';

export default function Home() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Layout>
      <div className="space-y-24 pb-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32">
          <div className="relative text-center max-w-4xl mx-auto px-4">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-widest mb-10 animate-fade-in border border-emerald-100">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Join the Eco Revolution</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-gray-900 leading-[1.1] mb-8 tracking-tight">
              Turn Plastic Waste into <br />
              <span className="relative inline-block text-emerald-600">
                Rewards
                <span className="absolute -bottom-2 left-0 w-full h-2 bg-emerald-200/50 -z-10 rounded-full"></span>
              </span>
            </h1>

            <p className="text-xl text-gray-600 leading-relaxed mb-12 max-w-2xl mx-auto font-medium">
              Collect plastic, earn points, and redeem amazing rewards while making our planet cleaner. 
              Every piece of plastic you collect makes a difference.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link 
                href={isAuthenticated ? "/collect" : "/signup"}
                className="group px-10 py-5 bg-emerald-500 text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200 hover:shadow-emerald-300 hover:-translate-y-1 flex items-center space-x-2"
              >
                <span>Start Collecting</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link 
                href="/dashboard"
                className="px-10 py-5 bg-white text-gray-800 border-2 border-gray-100 rounded-2xl font-bold text-lg hover:border-emerald-200 hover:text-emerald-600 transition-all hover:shadow-lg"
              >
                View Dashboard
              </Link>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-emerald-50 rounded-full blur-3xl opacity-50 -z-10"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-sky-50 rounded-full blur-3xl opacity-50 -z-10"></div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                📍
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Collect Plastic</h3>
              <p className="text-gray-500 leading-relaxed">
                Find nearby recycling centers and deposit your plastic waste safely and efficiently.
              </p>
            </div>
            
            <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="h-16 w-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                ⭐
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Earn Points</h3>
              <p className="text-gray-500 leading-relaxed">
                1 kg = 10 points. Every submission gets you closer to amazing rewards and eco-levels.
              </p>
            </div>

            <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                🎁
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Redeem Rewards</h3>
              <p className="text-gray-500 leading-relaxed">
                Convert your hard-earned points into UPI cash, shopping coupons, and exclusive gift cards.
              </p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
