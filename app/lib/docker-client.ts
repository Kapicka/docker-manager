import Docker from "dockerode";
import type {
  ContainerDetails,
  ContainerGroup,
  ContainerSummary,
  DockerConnectionSettings,
  DockerInfoResponse,
  ImageDetails,
  ImageSummary
} from "./types";

const CONNECTION_HEADER = "x-docker-connection";
const LOCAL_TCP_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
const REDACTED_VALUE = "<redacted>";
const SENSITIVE_ENV_PATTERN =
  /(password|passwd|pwd|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|credential|auth|session|cookie|cert)/i;

export class DockerConnectionError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "DockerConnectionError";
    this.status = status;
  }
}

export const parseConnectionSettings = (request: Request): DockerConnectionSettings => {
  const raw = request.headers.get(CONNECTION_HEADER);

  if (!raw) {
    return { mode: "default" };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DockerConnectionError("Invalid Docker connection settings", 400);
  }

  return validateConnectionSettings(parsed);
};

export const validateConnectionSettings = (value: unknown): DockerConnectionSettings => {
  if (!isRecord(value) || typeof value.mode !== "string") {
    throw new DockerConnectionError("Invalid Docker connection settings", 400);
  }

  if (value.mode === "default") {
    return { mode: "default" };
  }

  if (value.mode === "socket") {
    if (typeof value.socketPath !== "string" || value.socketPath.trim().length === 0) {
      throw new DockerConnectionError("Socket path is required", 400);
    }

    return {
      mode: "socket",
      socketPath: value.socketPath.trim()
    };
  }

  if (value.mode === "tcp") {
    if (typeof value.host !== "string" || !LOCAL_TCP_HOSTS.has(value.host.trim())) {
      throw new DockerConnectionError("Only local TCP Docker hosts are supported in v1", 400);
    }

    if (typeof value.port !== "number" || !Number.isInteger(value.port) || value.port < 1 || value.port > 65535) {
      throw new DockerConnectionError("Docker TCP port must be between 1 and 65535", 400);
    }

    if (value.protocol !== "http") {
      throw new DockerConnectionError("Only local HTTP Docker connections are supported in v1", 400);
    }

    return {
      mode: "tcp",
      host: value.host.trim(),
      port: value.port,
      protocol: "http"
    };
  }

  throw new DockerConnectionError("Invalid Docker connection settings", 400);
};

export const getDockerClient = (settings: DockerConnectionSettings): Docker => {
  if (settings.mode === "socket") {
    return new Docker({ socketPath: settings.socketPath });
  }

  if (settings.mode === "tcp") {
    return new Docker({
      host: settings.host,
      port: settings.port,
      protocol: settings.protocol
    });
  }

  return new Docker();
};

export const getDockerInfo = async (settings: DockerConnectionSettings): Promise<DockerInfoResponse> => {
  try {
    const docker = getDockerClient(settings);
    const info = await docker.info();

    return {
      connected: true,
      mode: settings.mode,
      serverVersion: info.ServerVersion ?? "Unknown",
      operatingSystem: info.OperatingSystem ?? "Unknown",
      containers: info.Containers ?? 0,
      images: info.Images ?? 0
    };
  } catch (error) {
    return {
      connected: false,
      mode: settings.mode,
      message: getDockerErrorMessage(error, "Docker is not reachable")
    };
  }
};

export const listContainerGroups = async (settings: DockerConnectionSettings): Promise<ContainerGroup[]> => {
  const docker = getDockerClient(settings);
  const containers = await docker.listContainers({ all: true });
  const summaries = containers.map(mapContainerSummary);
  const groups = new Map<string, ContainerSummary[]>();

  for (const container of summaries) {
    const groupId = container.groupType === "compose" ? `compose:${container.groupName}` : `container:${container.id}`;
    const groupContainers = groups.get(groupId) ?? [];
    groupContainers.push(container);
    groups.set(groupId, groupContainers);
  }

  return Array.from(groups.entries())
    .map(([id, groupContainers]) => {
      const [first] = groupContainers;
      const type = first?.groupType ?? "container";
      const name = type === "compose" ? first.groupName : first.name;
      const runningCount = groupContainers.filter((container) => container.state === "running").length;

      return {
        id,
        name,
        type,
        containerCount: groupContainers.length,
        runningCount,
        stoppedCount: groupContainers.length - runningCount,
        containers: groupContainers.sort((a, b) => a.name.localeCompare(b.name))
      };
    })
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "compose" ? -1 : 1;
      }

      return a.name.localeCompare(b.name);
    });
};

export const inspectContainer = async (settings: DockerConnectionSettings, id: string): Promise<ContainerDetails> => {
  const container = getDockerClient(settings).getContainer(id);
  const details = await container.inspect();
  const labels = details.Config?.Labels ?? {};
  const groupName = getComposeProject(labels) ?? normalizeContainerName(details.Name) ?? details.Id.slice(0, 12);
  const groupType = getComposeProject(labels) ? "compose" : "container";
  const ports = details.NetworkSettings?.Ports ?? {};

  return {
    id: details.Id,
    shortId: details.Id.slice(0, 12),
    name: normalizeContainerName(details.Name) ?? details.Id.slice(0, 12),
    image: details.Config?.Image ?? details.Image,
    state: details.State?.Status ?? "unknown",
    status: details.State?.Status ?? "Unknown",
    created: toIsoDate(details.Created),
    lastStarted: toIsoDate(details.State?.StartedAt),
    ports: Object.entries(ports).flatMap(([containerPort, bindings]) => {
      if (!bindings || bindings.length === 0) {
        return [containerPort];
      }

      return bindings.map((binding) => `${binding.HostIp ? `${binding.HostIp}:` : ""}${binding.HostPort}:${containerPort}`);
    }),
    groupName,
    groupType,
    mounts: (details.Mounts ?? []).map((mount) => `${mount.Source ?? mount.Name ?? "volume"}:${mount.Destination}`),
    environment: redactEnvironment(details.Config?.Env ?? []),
    command: Array.isArray(details.Config?.Cmd) ? details.Config.Cmd.join(" ") : details.Path ?? ""
  };
};

export const runContainerAction = async (
  settings: DockerConnectionSettings,
  id: string,
  action: "start" | "stop" | "restart" | "remove"
): Promise<void> => {
  const container = getDockerClient(settings).getContainer(id);

  if (action === "start") {
    await container.start();
    return;
  }

  if (action === "stop") {
    await container.stop();
    return;
  }

  if (action === "restart") {
    await container.restart();
    return;
  }

  await container.remove();
};

export const listImages = async (settings: DockerConnectionSettings): Promise<ImageSummary[]> => {
  const images = await getDockerClient(settings).listImages({ all: true });

  return images
    .map((image) => {
      const [repository, tag] = splitRepoTag(image.RepoTags?.[0]);

      return {
        id: image.Id,
        shortId: shortDockerId(image.Id),
        repository,
        tag,
        size: image.Size ?? 0,
        created: toIsoDate((image.Created ?? 0) * 1000),
        containers: image.Containers ?? 0
      };
    })
    .sort((a, b) => a.repository.localeCompare(b.repository));
};

export const inspectImage = async (settings: DockerConnectionSettings, id: string): Promise<ImageDetails> => {
  const image = await getDockerClient(settings).getImage(id).inspect();

  return {
    id: image.Id,
    repoTags: image.RepoTags ?? [],
    size: image.Size ?? 0,
    created: toIsoDate(image.Created),
    architecture: image.Architecture ?? "unknown",
    os: image.Os ?? "unknown",
    dockerVersion: image.DockerVersion ?? "unknown"
  };
};

export const getDockerErrorMessage = (error: unknown, fallback: string): string => {
  if (isDockerUnavailableError(error)) {
    return "Docker daemon is not reachable. Check that Docker is running and retry.";
  }

  if (isRecord(error)) {
    if (typeof error.reason === "string") {
      return error.reason;
    }

    if (typeof error.message === "string") {
      return error.message;
    }
  }

  return fallback;
};

export const getDockerErrorStatus = (error: unknown, fallbackStatus = 500): number => {
  if (!isRecord(error)) {
    return fallbackStatus;
  }

  if (isDockerUnavailableError(error)) {
    return 503;
  }

  const rawStatus = getNumericStatus(error.statusCode) ?? getNumericStatus(error.status);

  if (rawStatus === 304) {
    return 409;
  }

  if (rawStatus === 404 || rawStatus === 409) {
    return rawStatus;
  }

  return fallbackStatus;
};

export const isDockerUnavailableError = (error: unknown): boolean => {
  if (!isRecord(error)) {
    return false;
  }

  const code = typeof error.code === "string" ? error.code : undefined;

  if (code && ["ECONNREFUSED", "ECONNRESET", "ENOENT", "EPIPE", "ETIMEDOUT"].includes(code)) {
    return true;
  }

  const message = typeof error.message === "string" ? error.message.toLowerCase() : "";

  return (
    message.includes("connect econnrefused") ||
    message.includes("connect enoent") ||
    message.includes("socket hang up") ||
    message.includes("read econnreset") ||
    message.includes("write epipe")
  );
};

export const redactEnvironment = (environment: string[]): string[] => {
  return environment.map((entry) => {
    const separatorIndex = entry.indexOf("=");

    if (separatorIndex === -1) {
      return SENSITIVE_ENV_PATTERN.test(entry) ? `${entry}=${REDACTED_VALUE}` : entry;
    }

    const name = entry.slice(0, separatorIndex);

    if (!SENSITIVE_ENV_PATTERN.test(name)) {
      return entry;
    }

    return `${name}=${REDACTED_VALUE}`;
  });
};

const getNumericStatus = (value: unknown): number | undefined => {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
  }

  return undefined;
};

const mapContainerSummary = (container: Docker.ContainerInfo): ContainerSummary => {
  const labels = container.Labels ?? {};
  const composeProject = getComposeProject(labels);
  const name = normalizeContainerName(container.Names?.[0]) ?? container.Id.slice(0, 12);

  return {
    id: container.Id,
    shortId: container.Id.slice(0, 12),
    name,
    image: container.Image,
    state: container.State ?? "unknown",
    status: container.Status ?? "Unknown",
    created: toIsoDate((container.Created ?? 0) * 1000),
    ports: (container.Ports ?? []).map(formatPort),
    groupName: composeProject ?? name,
    groupType: composeProject ? "compose" : "container"
  };
};

const getComposeProject = (labels: Record<string, string>): string | undefined => {
  return labels["com.docker.compose.project"] || undefined;
};

const formatPort = (port: Docker.Port): string => {
  const privatePort = `${port.PrivatePort}/${port.Type}`;

  if (!port.PublicPort) {
    return privatePort;
  }

  return `${port.IP ? `${port.IP}:` : ""}${port.PublicPort}:${privatePort}`;
};

const normalizeContainerName = (name?: string): string | undefined => {
  if (!name) {
    return undefined;
  }

  return name.replace(/^\//, "");
};

const splitRepoTag = (repoTag?: string): [string, string] => {
  if (!repoTag || repoTag === "<none>:<none>") {
    return ["<none>", "<none>"];
  }

  const index = repoTag.lastIndexOf(":");

  if (index === -1) {
    return [repoTag, "latest"];
  }

  return [repoTag.slice(0, index), repoTag.slice(index + 1)];
};

const shortDockerId = (id: string): string => {
  return id.replace(/^sha256:/, "").slice(0, 12);
};

const toIsoDate = (value: string | number | undefined): string => {
  if (!value) {
    return "";
  }

  const date = typeof value === "number" ? new Date(value) : new Date(value);

  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() <= 1) {
    return "";
  }

  return date.toISOString();
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};
