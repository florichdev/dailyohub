function resolveApiUrl(): string {
  if (typeof window !== 'undefined') {
    const { hostname, port, origin } = window.location;
    // Portable LOCAL: backend serves API + frontend on :5000
    if ((hostname === 'localhost' || hostname === '127.0.0.1') && port === '5000') {
      return origin;
    }
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:5000';
}

export const API_URL = resolveApiUrl();
