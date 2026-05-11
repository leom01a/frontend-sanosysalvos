import { apiClient } from './client';
import type { GeoJsonFeatureCollection } from '@/types/api';

export const dashboardApi = {
  getGeoJson: async (lat?: number, lng?: number, radius?: number): Promise<GeoJsonFeatureCollection> => {
    const { data } = await apiClient.get<GeoJsonFeatureCollection>('/dashboard', {
      params: { lat, lng, radius },
    });
    return data;
  },
};
