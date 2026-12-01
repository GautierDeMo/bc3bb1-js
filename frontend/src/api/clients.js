import { apiRequest } from './client';

export function fetchClients() {
  return apiRequest('/api/clients');
}
