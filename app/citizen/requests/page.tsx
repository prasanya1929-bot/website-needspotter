'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { FacilityRequest } from '@/types';

export default function CitizenRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState<FacilityRequest[]>([]);
  const [session, setSession] = useState(storage.getSession());

  useEffect(() => {
    const currentSession = storage.getSession();
    if (!currentSession || currentSession.role !== 'citizen') {
      router.push('/location?role=citizen');
      return;
    }
    setSession(currentSession);
    
    const citizenRequests = storage.getRequestsByCitizen(
      currentSession.phone,
      currentSession.email,
      currentSession.isGuest
    );
    setRequests(citizenRequests.sort((a, b) => b.submittedAt - a.submittedAt));
  }, [router]);

  if (!session || session.role !== 'citizen') return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            My Requests
          </h1>

          {requests.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-600 text-lg">
                You haven't submitted any requests yet.
              </p>
              <button
                onClick={() => router.push('/citizen/report')}
                className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Report Missing Facility
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {request.facilityType}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {new Date(request.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">
                    <strong>Location:</strong> {request.location.area}, {request.location.city}, {request.location.state}
                  </p>
                  {request.description && (
                    <p className="text-gray-700 mt-2">
                      <strong>Description:</strong> {request.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={() => router.push('/citizen/dashboard')}
              className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}




