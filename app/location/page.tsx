'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Location } from '@/types';

function LocationSelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') as 'citizen' | 'authority' | 'vendor' | null;

  const [location, setLocation] = useState<Location>({
    state: '',
    city: '',
    area: '',
  });

  useEffect(() => {
    if (!role || !['citizen', 'authority', 'vendor'].includes(role)) {
      router.push('/');
    }
  }, [role, router]);

  const handleContinue = () => {
    if (location.state && location.city && location.area) {
      const params = new URLSearchParams({
        role: role!,
        state: location.state,
        city: location.city,
        area: location.area,
      });
      router.push(`/${role}/login?${params.toString()}`);
    }
  };

  const handleGuestAccess = () => {
    if (location.state && location.city && location.area) {
      const params = new URLSearchParams({
        role: 'citizen',
        state: location.state,
        city: location.city,
        area: location.area,
        guest: 'true',
      });
      router.push(`/citizen/dashboard?${params.toString()}`);
    }
  };

  if (!role) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Select Location
        </h1>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State
            </label>
            <input
              type="text"
              value={location.state}
              onChange={(e) => setLocation({ ...location, state: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter state"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <input
              type="text"
              value={location.city}
              onChange={(e) => setLocation({ ...location, city: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter city"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Area
            </label>
            <input
              type="text"
              value={location.area}
              onChange={(e) => setLocation({ ...location, area: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter area"
            />
          </div>

          <button
            onClick={handleContinue}
            disabled={!location.state || !location.city || !location.area}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Continue
          </button>

          {role === 'citizen' && (
            <button
              onClick={handleGuestAccess}
              disabled={!location.state || !location.city || !location.area}
              className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            >
              Guest Access
            </button>
          )}

          <button
            onClick={() => router.push('/')}
            className="w-full text-gray-600 py-2 rounded-lg font-medium hover:text-gray-800 transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LocationSelection() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <LocationSelectionContent />
    </Suspense>
  );
}




