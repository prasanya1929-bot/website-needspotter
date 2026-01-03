'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { storage } from '@/lib/storage';
import { UserSession } from '@/types';
import Link from 'next/link';

function CitizenDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let session = storage.getSession();
    
    // Handle guest access from URL params
    if (!session || session.role !== 'citizen') {
      const state = searchParams.get('state');
      const city = searchParams.get('city');
      const area = searchParams.get('area');
      const isGuest = searchParams.get('guest') === 'true';
      
      if (state && city && area && isGuest) {
        const guestSession: UserSession = {
          role: 'citizen',
          location: { state, city, area },
          isGuest: true,
        };
        storage.saveSession(guestSession);
        session = guestSession;
      } else {
        router.push('/location?role=citizen');
        return;
      }
    }
  }, [router, searchParams]);

  const handleLogout = () => {
    storage.clearSession();
    router.push('/');
  };

  const session = storage.getSession();
  if (!session || session.role !== 'citizen') return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Citizen Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Location: {session.location.area}, {session.location.city}, {session.location.state}
                {session.isGuest && ' (Guest)'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/citizen/report"
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105 text-center"
          >
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Report Missing Facility
            </h2>
            <p className="text-gray-600 text-sm">
              Submit a request for a missing facility
            </p>
          </Link>

          <Link
            href="/citizen/requests"
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105 text-center"
          >
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Check My Requests
            </h2>
            <p className="text-gray-600 text-sm">
              View all your submitted requests
            </p>
          </Link>

          <Link
            href="/citizen/demand-map"
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105 text-center"
          >
            <div className="text-6xl mb-4">🗺️</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              View Demand Map
            </h2>
            <p className="text-gray-600 text-sm">
              Explore demand across locations
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CitizenDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <CitizenDashboardContent />
    </Suspense>
  );
}

