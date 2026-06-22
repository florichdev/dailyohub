import { API_URL } from './apiUrl';
import { useAdminStore } from '@/stores/adminStore';

export async function adminFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = useAdminStore.getState().token;
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    useAdminStore.getState().logout();
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }

  return response;
}
