import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '../lib/store';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';


export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const { login } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      login(data.user, data.token, data.refreshToken);
      toast.success('Welcome back!');
      window.location.href = '/dashboard';
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      toast.error('Google Login is currently disabled (Firebase config missing). Please use email/password.');
      return;
    }
    setLoading(true);
    try {
      console.log('Initiating Google Login via Firebase...');
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      console.log('Firebase user retrieved:', user.email);
      const { data } = await apiClient.post('/auth/google-auth', {
        googleId: user.uid,
        email: user.email,
        firstName: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
        profileImage: user.photoURL
      });

      login(data.user, data.token, data.refreshToken);
      toast.success('Welcome back!');
      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Google Auth Error:', error);
      
      // Check for specific Firebase configuration error
      if (error.code === 'auth/configuration-not-found' || error.code === 'auth/operation-not-allowed') {
        toast.error('Firebase Auth is not configured. Simulation mode enabled.');
        setShowSimulation(true);
      } else {
        toast.error(error.response?.data?.error || error.message || 'Google Login failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const simulateGoogleLogin = async () => {
    setLoading(true);
    try {
      toast.loading('Simulating Google Auth...', { id: 'sim-auth' });
      
      // Simulated Google Profile
      const mockUser = {
        googleId: 'google-sim-' + Math.floor(Math.random() * 1000000),
        email: 'eco-warrior@example.com',
        firstName: 'Eco',
        lastName: 'Warrior',
        profileImage: 'https://ui-avatars.com/api/?name=Eco+Warrior&background=10b981&color=fff'
      };

      const { data } = await apiClient.post('/auth/google-auth', mockUser);
      
      login(data.user, data.token, data.refreshToken);
      toast.success('Simulation Successful! Welcome back.', { id: 'sim-auth' });
      window.location.href = '/dashboard';
    } catch (error) {
       console.error('Simulation Error:', error);
       toast.error('Simulation failed: ' + (error.response?.data?.error || error.message), { id: 'sim-auth' });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-black text-gray-900 mb-2">Welcome Back</h2>
        <p className="text-gray-500 font-medium">Continue your journey in making the planet cleaner.</p>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-emerald-100/50 border border-emerald-50">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg grayscale group-focus-within:grayscale-0 transition-all">📧</span>
              <input
                type="email"
                placeholder="eco-warrior@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Secret Password</label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg grayscale group-focus-within:grayscale-0 transition-all">🔒</span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
             <Link href="/forgot-password" size="sm" className="text-xs font-bold text-emerald-600 hover:text-emerald-700">
               Forgot Password?
             </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-xl hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50 hover:-translate-y-1 active:translate-y-0"
          >
            {loading ? 'Verifying...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-400 font-bold uppercase tracking-widest text-[10px]">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-6 w-full py-4 bg-white border-2 border-gray-50 text-gray-700 rounded-2xl font-bold flex items-center justify-center space-x-3 hover:bg-gray-50 hover:border-emerald-100 transition-all group"
          >
            <span className="text-xl">Google</span>
            <span className="text-gray-400 group-hover:text-emerald-500 transition-colors">→</span>
          </button>

          {showSimulation && (
            <button
              onClick={simulateGoogleLogin}
              className="mt-4 w-full py-3 bg-amber-50 border-2 border-amber-100 text-amber-700 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-amber-100 transition-all text-sm"
            >
              <span>🛠️</span>
              <span>Sign in with Mock Google (Dev Mode)</span>
            </button>
          )}
        </div>

        <div className="mt-8 pt-8 border-t border-gray-50 text-center">
          <p className="text-gray-500 font-medium">
            New to the revolution?{' '}
            <Link href="/signup" className="text-emerald-600 font-black hover:underline underline-offset-4">
              Join now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
