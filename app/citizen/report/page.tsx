'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { FacilityType } from '@/types';

const FACILITY_TYPES: FacilityType[] = [
  'Grocery Store',
  'Medical Shop',
  'Food Vendor',
  'Water / Electricity',
  'Other',
];

export default function ReportMissingFacility() {
  const router = useRouter();
  const [facilityType, setFacilityType] = useState<FacilityType>('Grocery Store');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [session, setSession] = useState(storage.getSession());

  useEffect(() => {
    const currentSession = storage.getSession();
    if (!currentSession || currentSession.role !== 'citizen') {
      router.push('/location?role=citizen');
      return;
    }
    setSession(currentSession);
  }, [router]);

  const handleSubmit = () => {
    if (!session || session.role !== 'citizen') return;

    const request = {
      id: Date.now().toString(),
      facilityType,
      location: session.location,
      description: description || undefined,
      citizenPhone: session.phone,
      citizenEmail: session.email,
      submittedAt: Date.now(),
      isGuest: session.isGuest || false,
    };

    storage.saveRequest(request);
    storage.addLocation(session.location);
    setSubmitted(true);
  };

  const handleBackToDashboard = () => {
    setSubmitted(false);
    router.push('/citizen/dashboard');
  };

  if (!session || session.role !== 'citizen') return null;

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Report has been submitted.
          </h2>
          <div className="space-y-3">
            <button
              onClick={handleBackToDashboard}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Back to Dashboard
            </button>
            <Link
              href="/citizen/requests"
              className="block w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              View All Requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Report Missing Facility
          </h1>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facility Type
              </label>
              <select
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value as FacilityType)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {FACILITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location (Pre-selected)
              </label>
              <div className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700">
                {session.location.area}, {session.location.city}, {session.location.state}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Add any additional details..."
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleSubmit}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Submit
              </button>
              <button
                onClick={() => router.push('/citizen/dashboard')}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

