export type PetType = 'DOG' | 'CAT' | 'OTHER';

export interface PetDto {
  id: number;
  name: string;
  type: PetType;
  age: number;
  description?: string;
  ownerId: number;
  imageUrl?: string;
  latitude: number;
  longitude: number;
  lost: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VetDto {
  id: number;
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  username: string;
  roles: number[];
}

export interface MeResponse {
  username: string;
  email: string;
  roles: number[];
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface CreatePetPayload {
  name: string;
  type: PetType;
  age: number;
  description?: string;
  imageUrl?: string;
  lost: boolean;
  latitude: number;
  longitude: number;
}

export interface UpdatePetPayload {
  name?: string;
  type?: PetType;
  age?: number;
  description?: string;
  imageUrl?: string;
  lost?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface CreateVetPayload {
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
}

export interface UpdateVetPayload {
  name?: string;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
}

export interface GeoJsonFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  properties: Record<string, unknown>;
}

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  correlationId?: string;
  timestamp?: string;
}

// Role IDs
export const ROLE_ADMIN = 1;
export const ROLE_USER = 2;
export const ROLE_REFUGIO = 3;
