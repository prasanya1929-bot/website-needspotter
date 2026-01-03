import { FacilityRequest, Location, UserSession } from '@/types';

const STORAGE_KEYS = {
  REQUESTS: 'facility_requests',
  SESSION: 'user_session',
  LOCATIONS: 'user_locations',
} as const;

export const storage = {
  // Facility Requests
  getRequests(): FacilityRequest[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    return data ? JSON.parse(data) : [];
  },

  saveRequest(request: FacilityRequest): void {
    const requests = this.getRequests();
    requests.push(request);
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  },

  getRequestsByCitizen(phone?: string, email?: string, isGuest?: boolean): FacilityRequest[] {
    const requests = this.getRequests();
    if (isGuest) {
      // For guests, we'll use session ID or return all guest requests
      return requests.filter(r => r.isGuest);
    }
    return requests.filter(r => 
      (phone && r.citizenPhone === phone) || 
      (email && r.citizenEmail === email)
    );
  },

  getAllLocations(): Location[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.LOCATIONS);
    return data ? JSON.parse(data) : [];
  },

  addLocation(location: Location): void {
    const locations = this.getAllLocations();
    const exists = locations.some(loc =>
      loc.state === location.state &&
      loc.city === location.city &&
      loc.area === location.area
    );
    if (!exists) {
      locations.push(location);
      localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
    }
  },

  // Session Management
  getSession(): UserSession | null {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.SESSION);
    return data ? JSON.parse(data) : null;
  },

  saveSession(session: UserSession): void {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    this.addLocation(session.location);
  },

  clearSession(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  // Helper to format location as string
  formatLocation(location: Location): string {
    return `${location.area}, ${location.city}, ${location.state}`;
  },

  // Get unique locations from requests
  getUniqueLocationsFromRequests(): Location[] {
    const requests = this.getRequests();
    const locationMap = new Map<string, Location>();
    
    requests.forEach(req => {
      const key = this.formatLocation(req.location);
      if (!locationMap.has(key)) {
        locationMap.set(key, req.location);
      }
    });

    return Array.from(locationMap.values());
  },
};




