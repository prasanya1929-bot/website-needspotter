export type UserRole = 'citizen' | 'authority' | 'vendor';

export interface Location {
  state: string;
  city: string;
  area: string;
}

export interface FacilityRequest {
  id: string;
  facilityType: FacilityType;
  location: Location;
  description?: string;
  citizenPhone?: string;
  citizenEmail?: string;
  submittedAt: number;
  isGuest: boolean;
}

export type FacilityType = 
  | 'Grocery Store'
  | 'Medical Shop'
  | 'Food Vendor'
  | 'Water / Electricity'
  | 'Other';

export interface UserSession {
  role: UserRole;
  location: Location;
  email?: string;
  phone?: string;
  isGuest?: boolean;
}

export interface DemandData {
  location: Location;
  facilityType: FacilityType;
  count: number;
}




