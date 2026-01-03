'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Location, FacilityType, FacilityRequest } from '@/types';
import { storage } from '@/lib/storage';

// Fix Leaflet icon issue in Next.js
if (typeof window !== 'undefined') {
  const L = require('leaflet');
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  });
}

// Dynamically import MapContainer to avoid SSR issues with Leaflet
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

const FACILITY_TYPES: FacilityType[] = [
  'Grocery Store',
  'Medical Shop',
  'Food Vendor',
  'Water / Electricity',
  'Other',
];

// Default map center (Hyderabad)
const DEFAULT_MAP_CENTER: [number, number] = [17.4452, 78.3489];
const DEFAULT_MAP_ZOOM = 12;

// Helper function to map area names to coordinates (returns [lat, lng] for Leaflet)
const getAreaCoordinates = (area: string, city: string): [number, number] => {
  // Common Hyderabad areas with approximate coordinates
  const areaCoordinates: Record<string, [number, number]> = {
    'Kukatpally': [17.4843, 78.3890],
    'Madhapur': [17.4486, 78.3908],
    'Hitech City': [17.4482, 78.3888],
    'Gachibowli': [17.4229, 78.3498],
    'Banjara Hills': [17.4239, 78.4274],
    'Jubilee Hills': [17.4334, 78.4062],
    'Secunderabad': [17.4399, 78.4983],
    'Begumpet': [17.4419, 78.4585],
    'Abids': [17.3871, 78.4788],
    'Himayatnagar': [17.3984, 78.4803],
    'Kondapur': [17.4782, 78.3568],
    'Manikonda': [17.3616, 78.3151],
  };

  // Try to find exact match first
  if (areaCoordinates[area]) {
    return areaCoordinates[area];
  }

  // Try case-insensitive match
  const normalizedArea = area.toLowerCase();
  for (const [key, coords] of Object.entries(areaCoordinates)) {
    if (key.toLowerCase() === normalizedArea) {
      return coords;
    }
  }

  // If not found, return default center with slight offset based on area hash
  // This ensures different areas show up at slightly different positions
  const hash = area.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return [
    DEFAULT_MAP_CENTER[0] + (hash % 10 - 5) * 0.01,
    DEFAULT_MAP_CENTER[1] + ((hash * 7) % 10 - 5) * 0.01,
  ];
};

interface DemandMapProps {
  userLocation: Location;
  onBack: () => void;
}

export default function DemandMap({ userLocation, onBack }: DemandMapProps) {
  const [selectedLocation, setSelectedLocation] = useState<Location>(userLocation);
  const [facilityFilter, setFacilityFilter] = useState<FacilityType | 'All Facilities'>('All Facilities');
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [requests, setRequests] = useState<FacilityRequest[]>([]);
  const [isMapReady, setIsMapReady] = useState(false);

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

  // Group all requests by area for map markers, filtered by facility filter only
  // (location filter is used for detail cards below, map shows all areas with demand)
  const groupedByArea = useMemo(() => {
    const grouped: Record<string, FacilityRequest[]> = {};
    
    // Filter requests based on facility filter only
    const filteredForMap = requests.filter(req => 
      facilityFilter === 'All Facilities' || req.facilityType === facilityFilter
    );
    
    filteredForMap.forEach((request) => {
      const areaKey = `${request.location.area}, ${request.location.city}, ${request.location.state}`;
      if (!grouped[areaKey]) {
        grouped[areaKey] = [];
      }
      grouped[areaKey].push(request);
    });

    return grouped;
  }, [requests, facilityFilter]);

  // Get map center based on selected location, fallback to default
  const mapCenter = useMemo(() => {
    return getAreaCoordinates(selectedLocation.area, selectedLocation.city);
  }, [selectedLocation]);

  // Calculate demand by facility type for each area
  const getAreaDemandByFacility = (areaRequests: FacilityRequest[]) => {
    const grouped: Record<FacilityType, number> = {
      'Grocery Store': 0,
      'Medical Shop': 0,
      'Food Vendor': 0,
      'Water / Electricity': 0,
      'Other': 0,
    };
    
    areaRequests.forEach(req => {
      grouped[req.facilityType] = (grouped[req.facilityType] || 0) + 1;
    });
    
    return grouped;
  };

  const totalDemand = filteredRequests.length;

  useEffect(() => {
    // Set map as ready after component mounts
    setIsMapReady(true);
  }, []);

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

          {/* Interactive Leaflet Map */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Interactive Demand Map</h2>
            {!isMapReady ? (
              <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-600">Loading map...</p>
              </div>
            ) : Object.keys(groupedByArea).length === 0 ? (
              <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <p className="text-gray-600 text-lg">No demand data available for selected filters.</p>
                </div>
              </div>
            ) : (
              <div className="w-full h-96 rounded-lg overflow-hidden border-2 border-gray-200">
                <MapContainer
                  key={`${selectedLocation.area}-${selectedLocation.city}-${facilityFilter}`}
                  center={mapCenter}
                  zoom={DEFAULT_MAP_ZOOM}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {Object.entries(groupedByArea).map(([areaKey, areaRequests]) => {
                    const locationObj = areaRequests[0].location;
                    const coordinates = getAreaCoordinates(locationObj.area, locationObj.city);
                    const demandByFacility = getAreaDemandByFacility(areaRequests);
                    
                    return (
                      <Marker key={areaKey} position={coordinates}>
                        <Popup>
                          <div className="p-2 min-w-[200px]">
                            <h3 className="font-semibold text-gray-900 mb-2 text-base">
                              {locationObj.area}
                            </h3>
                            <p className="text-sm text-gray-700 mb-2">
                              {locationObj.city}, {locationObj.state}
                            </p>
                            <div className="border-t border-gray-200 pt-2 mt-2">
                              <p className="text-sm font-medium text-indigo-600 mb-1">
                                <strong>Demand Count:</strong> {areaRequests.length} request{areaRequests.length !== 1 ? 's' : ''}
                              </p>
                              {facilityFilter === 'All Facilities' ? (
                                <div className="text-xs text-gray-600 mt-2">
                                  <p className="font-medium mb-1"><strong>Facility Types:</strong></p>
                                  <div className="space-y-0.5">
                                    {Object.entries(demandByFacility).map(([type, count]) => {
                                      if (count === 0) return null;
                                      return (
                                        <p key={type} className="pl-2">
                                          • {type}: <span className="font-semibold">{count}</span>
                                        </p>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-gray-600 mt-2">
                                  <strong>Facility Type:</strong> {facilityFilter}
                                </p>
                              )}
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                </MapContainer>
              </div>
            )}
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

