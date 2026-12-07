import type {
  AdminProfile,
  AdminRole,
  LoginCredentials,
  LoginResponse,
  ApiResponse,
  AuthResult,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

class AuthApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthApiError";
  }
}

async function authRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new AuthApiError("API URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !result?.success) {
    throw new AuthApiError(
      result?.message || "Something went wrong. Please try again.",
    );
  }

  return result.data as T;
}

// Login
export async function loginAdmin(
  credentials: LoginCredentials,
): Promise<AuthResult<LoginResponse>> {
  try {
    const data = await authRequest<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Login failed.",
    };
  }
}

// Get currently authenticated admin
export async function getCurrentAdmin(): Promise<AdminProfile | null> {
  try {
    const data = await authRequest<{ admin: AdminProfile }>("/api/auth/me", {
      method: "GET",
    });

    return data.admin;
  } catch {
    return null;
  }
}

// Logout
export async function logoutAdmin(): Promise<AuthResult<null>> {
  try {
    await authRequest<null>("/api/auth/logout", {
      method: "POST",
    });

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Logout failed.",
    };
  }
}

// Request password reset
export async function requestPasswordReset(
  userId: string,
): Promise<AuthResult<null>> {
  try {
    await authRequest<null>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ userId }),
    });

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Password reset request failed.",
    };
  }
}
