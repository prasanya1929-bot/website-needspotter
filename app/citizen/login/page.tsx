'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Location, UserSession } from '@/types';

function CitizenLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState<Location | null>(null);

  useEffect(() => {
    const state = searchParams.get('state');
    const city = searchParams.get('city');
    const area = searchParams.get('area');

    if (state && city && area) {
      setLocation({ state, city, area });
    } else {
      router.push('/location?role=citizen');
    }
  }, [searchParams, router]);

  const handleLogin = () => {
    if (location && (phone || email)) {
      const session: UserSession = {
        role: 'citizen',
        location,
        phone: phone || undefined,
        email: email || undefined,
        isGuest: false,
      };
      storage.saveSession(session);
      router.push('/citizen/dashboard');
    }
  };

  const handleGuestAccess = () => {
    if (location) {
      const session: UserSession = {
        role: 'citizen',
        location,
        isGuest: true,
      };
      storage.saveSession(session);
      router.push('/citizen/dashboard');
    }
  };

  if (!location) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
          Citizen Login
        </h1>
        <p className="text-sm text-gray-600 text-center mb-6">
          Location: {location.area}, {location.city}, {location.state}
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter email"
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={!phone && !email}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Login
          </button>

          <button
            onClick={handleGuestAccess}
            className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Continue as Guest
          </button>

          <button
            onClick={() => router.push('/location?role=citizen')}
            className="w-full text-gray-600 py-2 rounded-lg font-medium hover:text-gray-800 transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CitizenLogin() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <CitizenLoginContent />
    </Suspense>
  );
}




