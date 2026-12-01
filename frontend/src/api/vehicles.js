import { apiRequest } from './client';

export function fetchVehicles() {
  return apiRequest('/api/vehicles');
}

export function createVehicle(vehicle) {
  return apiRequest('/api/vehicles', { method: 'POST', body: vehicle });
}

export function updateVehicle(id, vehicle) {
  return apiRequest(`/api/vehicles/${id}`, { method: 'PUT', body: vehicle });
}

export function deleteVehicle(id) {
  return apiRequest(`/api/vehicles/${id}`, { method: 'DELETE' });
}
