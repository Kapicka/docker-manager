import type { DockerConnectionSettings } from "../lib/types";

export type ActiveTab = "containers" | "images";

export type ContainerAction = "start" | "stop" | "restart" | "remove";

export type PendingAction = {
  id: string;
  action: ContainerAction;
};

export type SettingsDraft = {
  mode: DockerConnectionSettings["mode"];
  socketPath: string;
  host: string;
  port: string;
  protocol: "http";
};
