import { api } from './client';

export type LoginRequest = { email: string; password: string };
export type LoginResponse = { token: string; userId: string; role: 'Manager' | 'TeamMember'; name: string; email: string };

export function getToken(): string | null { return localStorage.getItem('token'); }
export function getCurrentUserId(): string | null { return localStorage.getItem('uid'); }
export function getCurrentRole(): 'Manager' | 'TeamMember' | null { return (localStorage.getItem('role') as any) ?? null; }

export async function login(input: LoginRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/auth/login', input);
  const data = res.data;
  localStorage.setItem('token', data.token);
  localStorage.setItem('uid', data.userId);
  localStorage.setItem('role', data.role);
  localStorage.setItem('name', data.name);
  localStorage.setItem('email', data.email);
  return data;
}

export function logout(): void {
  try {
    ['token','uid','role','name','email'].forEach(k=>localStorage.removeItem(k));
  } finally {
    window.location.href = '/login';
  }
}

// Attach token to API requests
api.interceptors.request.use((config)=>{
  const token = getToken();
  if (token) config.headers = { ...(config.headers ?? {}), Authorization: `Bearer ${token}` } as any;
  return config;
});

export const isManager = () => getCurrentRole() === 'Manager';
export const isTeamMember = () => getCurrentRole() === 'TeamMember';
