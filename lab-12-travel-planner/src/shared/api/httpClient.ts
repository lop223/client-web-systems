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

export async function httpRequest<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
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
    throw new ApiError(
      0,
      "Помилка мережі. Перевірте інтернет-з’єднання.",
      error,
    );
  }

  const rawText = await response.text();
  let payload: unknown = null;

  if (rawText) {
    try {
      payload = JSON.parse(rawText) as unknown;
    } catch {
      payload = rawText;
    }
  }

  if (!response.ok) {
    const serverMessage =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof (payload as { message: unknown }).message === "string"
        ? (payload as { message: string }).message
        : typeof payload === "string" && payload.trim()
          ? payload
          : `HTTP помилка ${response.status}`;

    throw new ApiError(response.status, serverMessage, payload);
  }

  if (payload === null || typeof payload === "string") {
    throw new ApiError(
      response.status,
      "Сервер повернув некоректний формат даних",
      payload,
    );
  }

  return payload as T;
}
