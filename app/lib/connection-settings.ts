import type { SettingsDraft } from "../components/dashboard-types";
import type { DockerConnectionSettings } from "./types";

const CONNECTION_STORAGE_KEY = "docker-manager.connection";

export const DEFAULT_CONNECTION: DockerConnectionSettings = { mode: "default" };

export const loadSavedConnection = (): DockerConnectionSettings => {
  if (typeof window === "undefined") {
    return DEFAULT_CONNECTION;
  }

  const raw = localStorage.getItem(CONNECTION_STORAGE_KEY);

  if (!raw) {
    return DEFAULT_CONNECTION;
  }

  try {
    return parseClientConnection(JSON.parse(raw));
  } catch {
    localStorage.removeItem(CONNECTION_STORAGE_KEY);
    return DEFAULT_CONNECTION;
  }
};

export const saveConnection = (settings: DockerConnectionSettings) => {
  localStorage.setItem(CONNECTION_STORAGE_KEY, JSON.stringify(settings));
};

export const settingsToDraft = (settings: DockerConnectionSettings): SettingsDraft => {
  if (settings.mode === "socket") {
    return {
      mode: "socket",
      socketPath: settings.socketPath,
      host: "127.0.0.1",
      port: "2375",
      protocol: "http"
    };
  }

  if (settings.mode === "tcp") {
    return {
      mode: "tcp",
      socketPath: "/var/run/docker.sock",
      host: settings.host,
      port: String(settings.port),
      protocol: "http"
    };
  }

  return {
    mode: "default",
    socketPath: "/var/run/docker.sock",
    host: "127.0.0.1",
    port: "2375",
    protocol: "http"
  };
};

export const draftToSettings = (draft: SettingsDraft): DockerConnectionSettings => {
  if (draft.mode === "socket") {
    return {
      mode: "socket",
      socketPath: draft.socketPath.trim() || "/var/run/docker.sock"
    };
  }

  if (draft.mode === "tcp") {
    const port = Number(draft.port);

    return {
      mode: "tcp",
      host: draft.host.trim() || "127.0.0.1",
      port: Number.isInteger(port) ? port : 2375,
      protocol: "http"
    };
  }

  return DEFAULT_CONNECTION;
};

export const getConnectionLabel = (settings: DockerConnectionSettings): string => {
  if (settings.mode === "socket") {
    return `Socket ${settings.socketPath}`;
  }

  if (settings.mode === "tcp") {
    return `${settings.host}:${settings.port}`;
  }

  return "Default Docker";
};

const parseClientConnection = (value: unknown): DockerConnectionSettings => {
  if (!isRecord(value) || typeof value.mode !== "string") {
    return DEFAULT_CONNECTION;
  }

  if (value.mode === "socket" && typeof value.socketPath === "string") {
    return { mode: "socket", socketPath: value.socketPath };
  }

  if (
    value.mode === "tcp" &&
    typeof value.host === "string" &&
    typeof value.port === "number" &&
    value.protocol === "http"
  ) {
    return { mode: "tcp", host: value.host, port: value.port, protocol: "http" };
  }

  return DEFAULT_CONNECTION;
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};
