import React, { useState } from 'react';
import Link from 'next/link';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { useAuthStore } from '../lib/store';


export default function SignupForm() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    password: '',
    city: '',
  });
  const [loading, setLoading] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiClient.post('/auth/signup', formData);
      toast.success('Registration successful! Please login.');
      window.location.href = '/login';
    } catch (error) {
      console.error('Registration error:', error);
      const errorMsg = error.response?.data?.error || 
                       error.response?.data?.errors?.[0]?.msg || 
                       'Registration failed. Please try again.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const { login } = useAuthStore();

  const handleGoogleLogin = async () => {
    if (!auth) {
      toast.error('Google Signup is currently disabled (Firebase config missing). Please use the form.');
      return;
    }
    setLoading(true);
    try {
      console.log('Initiating Google Signup via Firebase...');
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
      toast.success('Welcome to Trash-To-Treasure!');
      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Google Auth Error:', error);
      
      // Check for specific Firebase configuration error
      if (error.code === 'auth/configuration-not-found' || error.code === 'auth/operation-not-allowed') {
        toast.error('Firebase Auth is not configured. Simulation mode enabled.');
        setShowSimulation(true);
      } else {
        toast.error(error.response?.data?.error || error.message || 'Google signup failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const simulateGoogleSignup = async () => {
    setLoading(true);
    try {
      toast.loading('Simulating Google Signup...', { id: 'sim-signup' });
      
      // Simulated Google Profile
      const mockUser = {
        googleId: 'google-sim-' + Math.floor(Math.random() * 1000000),
        email: 'new-eco-hero@example.com',
        firstName: 'New',
        lastName: 'Eco Hero',
        profileImage: 'https://ui-avatars.com/api/?name=New+Eco+Hero&background=10b981&color=fff'
      };

      const { data } = await apiClient.post('/auth/google-auth', mockUser);
      
      login(data.user, data.token, data.refreshToken);
      toast.success('Simulation Successful! Welcome to the revolution.', { id: 'sim-signup' });
      window.location.href = '/dashboard';
    } catch (error) {
       console.error('Simulation Error:', error);
       toast.error('Simulation failed: ' + (error.response?.data?.error || error.message), { id: 'sim-signup' });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-black text-gray-900 mb-2">Create Your Account</h2>
        <p className="text-gray-500 font-medium">Join the community of eco-conscious reward earners.</p>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-emerald-100/50 border border-emerald-50">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">First Name</label>
              <input
                type="text"
                name="first_name"
                placeholder="Jane"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Last Name</label>
              <input
                type="text"
                name="last_name"
                placeholder="Doe"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="jane.doe@example.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                placeholder="9010710262"
                value={formData.phone_number}
                onChange={handleChange}
                className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">City</label>
              <input
                type="text"
                name="city"
                placeholder="Hyderabad"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Create Password</label>
            <input
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-6 py-4 bg-gray-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium text-gray-700"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-xl hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50 hover:-translate-y-1 active:translate-y-0"
          >
            {loading ? 'Creating Account...' : 'Join Trash-To-Treasure'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-400 font-bold uppercase tracking-widest text-[10px]">Or join with</span>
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
              onClick={simulateGoogleSignup}
              className="mt-4 w-full py-3 bg-amber-50 border-2 border-amber-100 text-amber-700 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-amber-100 transition-all text-sm"
            >
              <span>🛠️</span>
              <span>Join with Mock Google (Dev Mode)</span>
            </button>
          )}
        </div>

        <div className="mt-8 pt-8 border-t border-gray-50 text-center">
          <p className="text-gray-500 font-medium">
            Already a member?{' '}
            <Link href="/login" className="text-emerald-600 font-black hover:underline underline-offset-4">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
