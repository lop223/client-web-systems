export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "Api Error";
    this.status = status;
    this.details = details;
  }
}

export const httpRequest = async <T>(
  url: string,
  options?: RequestInit,
): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...options?.headers,
      },
    });
  } catch (error) {
    throw new ApiError(0, "Помилка мережі. Перевірте з'єднання.", error);
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application-json")) {
    try {
      payload = response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof (payload as { message: unknown }).message === "string"
        ? (payload as { message: string }).message
        : `HTTP помилка ${response.status}`;

    throw new ApiError(response.status, serverMessage, payload);
  }

  return payload as T;
};
