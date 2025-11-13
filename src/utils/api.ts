import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-ccc97a87`;

export async function apiCall(
  endpoint: string,
  options: RequestInit = {},
  useAuth: boolean = true
) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (useAuth) {
    const token = localStorage.getItem('access_token') || publicAnonKey;
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error (${endpoint}):`, data);
      throw new Error(data.error || 'خطا در ارتباط با سرور');
    }

    return data;
  } catch (error) {
    console.error(`API Call Failed (${endpoint}):`, error);
    throw error;
  }
}
