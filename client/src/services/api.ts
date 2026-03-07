const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

export interface AuthMeResponse {
  userId: string;
  email: string;
  recoveredVector: number[] | null;
  matrixProof: {
    dimension: number;
    matrixKu: number[][];
    transformedVector: number[];
  } | null;
}

export interface SignupPayload {
  email: string;
  password: string;
  questionnaire: Record<string, number>;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function apiSignup(payload: SignupPayload): Promise<{ userId: string; normalizedVector: number[] }> {
  const res = await fetch(`${API_BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const body = await res.json();
    throw new Error(body.error ?? "Signup failed");
  }

  return res.json();
}

export async function apiLogin(payload: LoginPayload): Promise<AuthMeResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const body = await res.json();
    throw new Error(body.error ?? "Login failed");
  }

  return res.json();
}

export async function apiGetMe(): Promise<AuthMeResponse | null> {
  const res = await fetch(`${API_BASE}/api/auth/me`, { credentials: "include" });
  if (res.status === 401) return null;
  if (!res.ok) return null;
  return res.json();
}

export async function apiLogout(): Promise<void> {
  await fetch(`${API_BASE}/api/auth/logout`, {
    method: "POST",
    credentials: "include"
  });
}

export async function apiStorageProof(): Promise<any> {
  const res = await fetch(`${API_BASE}/api/auth/storage-proof`, { credentials: "include" });
  if (!res.ok) {
    const body = await res.json();
    throw new Error(body.error ?? "Failed to load storage proof");
  }
  return res.json();
}
