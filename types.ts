export interface User {
  id: number;
  email: string;
  role: 'student' | 'admin';
  full_name: string;
  score?: number;
  governorate?: string;
  phone?: string;
}

export interface University {
  id: number;
  name: string;
  type: string;
  lat?: number;
  lng?: number;
}

export interface College {
  id: number;
  university_id: number;
  university_name?: string;
  name: string;
  min_score_required: number;
  fees: number;
  capacity: number;
  education_period: number;
  lat?: number;
  lng?: number;
}

export interface RouteResult {
  found: boolean;
  distance_m: number;
  time_min: number;
  geometry: any;
  hub?: {
    id: number;
    name: string;
    lat: number;
    lng: number;
  };
}

export interface FeatureCollection {
  type: "FeatureCollection";
  features: any[];
}
