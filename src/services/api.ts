
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "http://192.168.137.1:4000/api/v1";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
};

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type AuthResult = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong");
  }

  return result.data as T;
}

async function saveTokens(tokens: AuthTokens) {
  await SecureStore.setItemAsync(
    ACCESS_TOKEN_KEY,
    tokens.accessToken
  );

  await SecureStore.setItemAsync(
    REFRESH_TOKEN_KEY,
    tokens.refreshToken
  );
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const result = await request<AuthResult>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });

  await saveTokens(result);

  return result.user;
}

export async function login(
  email: string,
  password: string
): Promise<AuthUser> {
  const result = await request<AuthResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  await saveTokens(result);

  return result.user;
}

export async function getProfile(): Promise<AuthUser> {
  const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

  if (!token) {
    throw new Error("You are not logged in");
  }

  return request<AuthUser>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function logout(): Promise<void> {
  const accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);

  try {
    if (accessToken && refreshToken) {
      await request("/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }
}
