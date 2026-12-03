const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:4000/api/v1";

type ApiResponse<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  error?:
    | string
    | {
        message?: string | string[];
      };
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit & { next?: { revalidate?: number } },
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok) {
    const errorMessage =
      typeof payload?.error === "object"
        ? Array.isArray(payload.error.message)
          ? payload.error.message.join(", ")
          : payload.error.message
        : payload?.error;

    throw new ApiError(
      payload?.message ?? errorMessage ?? "The request could not be completed.",
      response.status,
    );
  }

  return (payload?.data ?? payload) as T;
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  title: string;
  inquiryType: string;
  preferredContactMethod: string;
  subject: string;
  message: string;
  website: string;
}) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = (await response.json().catch(() => null)) as (ApiResponse<never> & { confirmationSent?: boolean }) | null;
  if (!response.ok || result?.success !== true) {
    throw new ApiError(result?.message ?? "We couldn't send your message. Please try again.", response.status);
  }
  return { confirmationSent: result.confirmationSent === true };
}

export function submitRegistration(input: {
  childName: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  ageGroup: string;
  message?: string;
}) {
  return apiRequest("/registrations", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
