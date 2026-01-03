'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import Link from 'next/link';

export default function VendorDashboard() {
  const router = useRouter();

  useEffect(() => {
    const session = storage.getSession();
    if (!session || session.role !== 'vendor') {
      router.push('/location?role=vendor');
    }
  }, [router]);

  const handleLogout = () => {
    storage.clearSession();
    router.push('/');
  };

  const session = storage.getSession();
  if (!session || session.role !== 'vendor') return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Location: {session.location.area}, {session.location.city}, {session.location.state}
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

        <div className="flex justify-center">
          <Link
            href="/vendor/demand-map"
            className="bg-white rounded-xl shadow-lg p-12 hover:shadow-xl transition-shadow transform hover:scale-105 text-center max-w-md w-full"
          >
            <div className="text-6xl mb-4">🗺️</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              View Demand Map
            </h2>
            <p className="text-gray-600">
              Explore demand opportunities across locations
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}




