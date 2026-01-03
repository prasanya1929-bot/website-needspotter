'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { FacilityRequest, FacilityType } from '@/types';

export default function AuthorityRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState<FacilityRequest[]>([]);
  const [session, setSession] = useState(storage.getSession());

  useEffect(() => {
    const currentSession = storage.getSession();
    if (!currentSession || currentSession.role !== 'authority') {
      router.push('/location?role=authority');
      return;
    }
    setSession(currentSession);
    setRequests(storage.getRequests());
  }, [router]);

  // Group requests by facility type and location
  const groupedRequests = useMemo(() => {
    const grouped: Record<string, Record<string, FacilityRequest[]>> = {};

    requests.forEach((request) => {
      const locationKey = `${request.location.area}, ${request.location.city}, ${request.location.state}`;
      const facilityType = request.facilityType;

      if (!grouped[facilityType]) {
        grouped[facilityType] = {};
      }
      if (!grouped[facilityType][locationKey]) {
        grouped[facilityType][locationKey] = [];
      }
      grouped[facilityType][locationKey].push(request);
    });

    return grouped;
  }, [requests]);

  if (!session || session.role !== 'authority') return null;

  const facilityTypes = Object.keys(groupedRequests) as FacilityType[];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Requests by Product and Area
          </h1>

          {requests.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-600 text-lg">
                No requests have been submitted yet.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {facilityTypes.map((facilityType) => (
                <div key={facilityType} className="border border-gray-200 rounded-lg p-6">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    {facilityType}
                  </h2>
                  <div className="space-y-4">
                    {Object.entries(groupedRequests[facilityType]).map(
                      ([location, locationRequests]) => (
                        <div
                          key={location}
                          className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                        >
                          <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-medium text-gray-800">
                              {location}
                            </h3>
                            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                              {locationRequests.length} request
                              {locationRequests.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="space-y-2">
                            {locationRequests.map((request) => (
                              <div
                                key={request.id}
                                className="bg-white rounded p-3 border border-gray-200"
                              >
                                <div className="text-sm text-gray-600">
                                  <strong>Submitted:</strong>{' '}
                                  {new Date(request.submittedAt).toLocaleString()}
                                </div>
                                {request.description && (
                                  <div className="mt-1 text-gray-700">
                                    {request.description}
                                  </div>
                                )}
                                {(request.citizenPhone || request.citizenEmail) && (
                                  <div className="mt-1 text-xs text-gray-500">
                                    Contact: {request.citizenPhone || request.citizenEmail}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={() => router.push('/authority/dashboard')}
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




