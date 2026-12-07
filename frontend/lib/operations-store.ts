import type {
  AuditLogEntry,
  DrawCycle,
  DrawStatus,
  OperationsSnapshot,
  PayoutAudit,
  PayoutAuditStatus,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type OperationResult<T> =
  | ({ ok: true } & T)
  | { ok: false; status: number; error: string };

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

async function operationsRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("API URL is not configured.");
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
    throw new Error(
      result?.message || "Something went wrong. Please try again.",
    );
  }

  return result.data as T;
}

// Get dashboard data
export async function getOperationsSnapshot(): Promise<OperationsSnapshot> {
  return operationsRequest<OperationsSnapshot>("/api/operations/snapshot", {
    method: "GET",
  });
}

// Create a new draw cycle
export async function createDrawCycle(input: {
  title: string;
  regionCode: string;
  prizePoolInr: number;
  scheduledAt: string;
}): Promise<OperationResult<{ draw: DrawCycle }>> {
  try {
    const data = await operationsRequest<{ draw: DrawCycle }>("/api/draws", {
      method: "POST",
      body: JSON.stringify(input),
    });

    return { ok: true, ...data };
  } catch (error) {
    return {
      ok: false,
      status: 400,
      error: error instanceof Error ? error.message : "Failed to create draw.",
    };
  }
}

// Update draw cycle status
export async function updateDrawCycleStatus(
  drawId: string,
  nextStatus: DrawStatus,
): Promise<OperationResult<{ draw: DrawCycle }>> {
  try {
    const data = await operationsRequest<{ draw: DrawCycle }>(
      `/api/draws/${encodeURIComponent(drawId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      },
    );

    return { ok: true, ...data };
  } catch (error) {
    return {
      ok: false,
      status: 400,
      error:
        error instanceof Error
          ? error.message
          : "Failed to update draw status.",
    };
  }
}

// Review a payout
export async function reviewPayoutAudit(
  payoutId: string,
  status: PayoutAuditStatus,
): Promise<OperationResult<{ payout: PayoutAudit }>> {
  try {
    const data = await operationsRequest<{ payout: PayoutAudit }>(
      `/api/payouts/${encodeURIComponent(payoutId)}/review`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    );

    return { ok: true, ...data };
  } catch (error) {
    return {
      ok: false,
      status: 400,
      error:
        error instanceof Error ? error.message : "Failed to review payout.",
    };
  }
}
