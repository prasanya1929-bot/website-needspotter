'use client';

import { useState, useMemo, useEffect } from 'react';
import { Location, FacilityType, FacilityRequest } from '@/types';
import { storage } from '@/lib/storage';

const FACILITY_TYPES: FacilityType[] = [
  'Grocery Store',
  'Medical Shop',
  'Food Vendor',
  'Water / Electricity',
  'Other',
];

interface DemandMapProps {
  userLocation: Location;
  onBack: () => void;
}

export default function DemandMap({ userLocation, onBack }: DemandMapProps) {
  const [selectedLocation, setSelectedLocation] = useState<Location>(userLocation);
  const [facilityFilter, setFacilityFilter] = useState<FacilityType | 'All Facilities'>('All Facilities');
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [requests, setRequests] = useState<FacilityRequest[]>([]);

  useEffect(() => {
    // Get all unique locations from requests
    const uniqueLocations = storage.getUniqueLocationsFromRequests();
    const allStoredLocations = storage.getAllLocations();
    
    // Combine and deduplicate - always include userLocation first
    const locationMap = new Map<string, Location>();
    
    // Always add userLocation first to ensure it's included
    const userKey = `${userLocation.area}, ${userLocation.city}, ${userLocation.state}`;
    locationMap.set(userKey, userLocation);
    
    [...uniqueLocations, ...allStoredLocations].forEach(loc => {
      const key = `${loc.area}, ${loc.city}, ${loc.state}`;
      if (!locationMap.has(key)) {
        locationMap.set(key, loc);
      }
    });

    const locations = Array.from(locationMap.values());
    // Ensure userLocation is first in the list
    const sortedLocations = [
      userLocation,
      ...locations.filter(loc => 
        loc.area !== userLocation.area || 
        loc.city !== userLocation.city || 
        loc.state !== userLocation.state
      )
    ];
    setAllLocations(sortedLocations);
    
    // Load all requests
    setRequests(storage.getRequests());
  }, [userLocation]);

  // Filter requests based on selected location and facility type
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const locationMatch =
        req.location.state === selectedLocation.state &&
        req.location.city === selectedLocation.city &&
        req.location.area === selectedLocation.area;
      
      const facilityMatch =
        facilityFilter === 'All Facilities' || req.facilityType === facilityFilter;

      return locationMatch && facilityMatch;
    });
  }, [requests, selectedLocation, facilityFilter]);

  // Group requests by facility type for the selected location
  const demandByFacility = useMemo(() => {
    const grouped: Record<FacilityType, number> = {
      'Grocery Store': 0,
      'Medical Shop': 0,
      'Food Vendor': 0,
      'Water / Electricity': 0,
      'Other': 0,
    };

    filteredRequests.forEach(req => {
      grouped[req.facilityType] = (grouped[req.facilityType] || 0) + 1;
    });

    return grouped;
  }, [filteredRequests]);

  const totalDemand = filteredRequests.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Demand Map</h1>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <select
                value={`${selectedLocation.area}, ${selectedLocation.city}, ${selectedLocation.state}`}
                onChange={(e) => {
                  const parts = e.target.value.split(', ');
                  if (parts.length === 3) {
                    setSelectedLocation({ area: parts[0], city: parts[1], state: parts[2] });
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {allLocations.map((loc, idx) => (
                  <option
                    key={idx}
                    value={`${loc.area}, ${loc.city}, ${loc.state}`}
                  >
                    {loc.area}, {loc.city}, {loc.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facility Filter
              </label>
              <select
                value={facilityFilter}
                onChange={(e) =>
                  setFacilityFilter(e.target.value as FacilityType | 'All Facilities')
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="All Facilities">All Facilities</option>
                {FACILITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {totalDemand === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <div className="text-6xl mb-4">📍</div>
              <p className="text-gray-600 text-lg">
                No demand data for this location yet.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-indigo-50 rounded-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  {selectedLocation.area}, {selectedLocation.city}, {selectedLocation.state}
                </h2>
                <div className="text-3xl font-bold text-indigo-600 mb-2">
                  Total Demand: {totalDemand}
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {FACILITY_TYPES.map((facility) => {
                  const count = demandByFacility[facility] || 0;
                  if (facilityFilter !== 'All Facilities' && facilityFilter !== facility) {
                    return null;
                  }
                  return (
                    <div
                      key={facility}
                      className={`border-2 rounded-lg p-4 ${
                        count > 0
                          ? 'border-indigo-300 bg-indigo-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900">{facility}</span>
                        <span
                          className={`text-2xl font-bold ${
                            count > 0 ? 'text-indigo-600' : 'text-gray-400'
                          }`}
                        >
                          {count}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {facilityFilter !== 'All Facilities' && demandByFacility[facilityFilter] > 0 && (
                <div className="mt-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Request Details ({facilityFilter})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {filteredRequests.map((request) => (
                      <div
                        key={request.id}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                      >
                        <div className="text-sm text-gray-600">
                          Submitted: {new Date(request.submittedAt).toLocaleString()}
                        </div>
                        {request.description && (
                          <div className="mt-2 text-gray-700">{request.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={onBack}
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

