export type DockerConnectionSettings =
  | {
      mode: "default";
    }
  | {
      mode: "socket";
      socketPath: string;
    }
  | {
      mode: "tcp";
      host: string;
      port: number;
      protocol: "http";
    };

export type DockerInfoResponse =
  | {
      connected: true;
      mode: DockerConnectionSettings["mode"];
      serverVersion: string;
      operatingSystem: string;
      containers: number;
      images: number;
    }
  | {
      connected: false;
      mode: DockerConnectionSettings["mode"];
      message: string;
    };

export type ApiErrorResponse = {
  ok?: false;
  message: string;
};

export type ContainerState =
  | "created"
  | "restarting"
  | "running"
  | "removing"
  | "paused"
  | "exited"
  | "dead"
  | string;

export type ContainerSummary = {
  id: string;
  shortId: string;
  name: string;
  image: string;
  state: ContainerState;
  status: string;
  created: string;
  ports: string[];
  groupName: string;
  groupType: ContainerGroup["type"];
};

export type ContainerGroup = {
  id: string;
  name: string;
  type: "compose" | "container";
  containerCount: number;
  runningCount: number;
  stoppedCount: number;
  containers: ContainerSummary[];
};

export type ContainerDetails = ContainerSummary & {
  lastStarted: string;
  mounts: string[];
  environment: string[];
  command: string;
};

export type ImageSummary = {
  id: string;
  shortId: string;
  repository: string;
  tag: string;
  size: number;
  created: string;
  containers: number;
};

export type ImageDetails = {
  id: string;
  repoTags: string[];
  size: number;
  created: string;
  architecture: string;
  os: string;
  dockerVersion: string;
};
