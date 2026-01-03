'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  const handleRoleSelect = (role: 'citizen' | 'authority' | 'vendor') => {
    router.push(`/location?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Demand Management System
          </h1>
          <p className="text-xl text-gray-600">
            Connect Citizens, Authorities, and Vendors
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <button
            onClick={() => handleRoleSelect('citizen')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105"
          >
            <div className="text-6xl mb-4">👤</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Citizen</h2>
            <p className="text-gray-600">
              Report missing facilities and track demand
            </p>
          </button>

          <button
            onClick={() => handleRoleSelect('authority')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105"
          >
            <div className="text-6xl mb-4">🏛️</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Authority</h2>
            <p className="text-gray-600">
              View and manage citizen requests
            </p>
          </button>

          <button
            onClick={() => handleRoleSelect('vendor')}
            className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:scale-105"
          >
            <div className="text-6xl mb-4">🏪</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Vendor</h2>
            <p className="text-gray-600">
              Explore demand opportunities
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}




