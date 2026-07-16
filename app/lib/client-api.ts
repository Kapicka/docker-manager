import type { ContainerAction } from "../components/dashboard-types";
import type { ApiErrorResponse, DockerConnectionSettings, DockerInfoResponse } from "./types";

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export const isDockerUnavailableApiError = (error: unknown): error is ApiRequestError => {
  return error instanceof ApiRequestError && error.status === 503;
};

export const requestDockerInfo = async (settings: DockerConnectionSettings): Promise<DockerInfoResponse> => {
  const response = await fetch("/api/docker/info", {
    headers: connectionHeaders(settings)
  });
  const payload = (await response.json()) as DockerInfoResponse | ApiErrorResponse;

  if (!response.ok && !("connected" in payload)) {
    throw new ApiRequestError(payload.message, response.status);
  }

  return payload as DockerInfoResponse;
};

export const requestJson = async <T>(path: string, settings: DockerConnectionSettings, init?: RequestInit): Promise<T> => {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...connectionHeaders(settings),
      ...(init?.headers ?? {})
    }
  });
  const payload = (await response.json()) as T | ApiErrorResponse;

  if (!response.ok) {
    const errorPayload = payload as ApiErrorResponse;
    throw new ApiRequestError(errorPayload.message ?? "Request failed", response.status);
  }

  return payload as T;
};

export const requestContainerAction = async (
  id: string,
  action: ContainerAction,
  settings: DockerConnectionSettings
): Promise<void> => {
  const endpoint =
    action === "remove" ? `/api/containers/${encodeURIComponent(id)}` : `/api/containers/${encodeURIComponent(id)}/${action}`;

  await requestJson<{ ok: true }>(endpoint, settings, {
    method: action === "remove" ? "DELETE" : "POST"
  });
};

const connectionHeaders = (settings: DockerConnectionSettings): HeadersInit => {
  return {
    "x-docker-connection": JSON.stringify(settings)
  };
};
