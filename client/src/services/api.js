const BASE = '/api';

const getToken = () => localStorage.getItem('safiri_token');

async function req(method, path, body = null) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  auth: {
    login:  (email, password)          => req('POST', '/auth/login',  { email, password }),
    signup: (name, email, password, phone) => req('POST', '/auth/signup', { name, email, password, phone }),
  },
  destinations: {
    list:   (params = {}) => req('GET', '/destinations?' + new URLSearchParams(params)),
    get:    (id)          => req('GET', `/destinations/${id}`),
  },
  transport: {
    list:   (params = {}) => req('GET', '/transport?' + new URLSearchParams(params)),
  },
  accommodations: {
    list:   (params = {}) => req('GET', '/accommodations?' + new URLSearchParams(params)),
  },
  bookings: {
    list:   ()     => req('GET',    '/bookings'),
    create: (data) => req('POST',   '/bookings', data),
    cancel: (id)   => req('DELETE', `/bookings/${id}`),
  },
  itinerary: {
    generate: (data) => req('POST', '/itinerary/generate', data),
  },
};
