import type { ContainerAction, PendingAction } from "../components/dashboard-types";
import type { ContainerSummary } from "./types";

export const isPending = (pendingAction: PendingAction | null, id: string, action: ContainerAction) => {
  return pendingAction?.id === id && pendingAction.action === action;
};

export const getContainerGroupLabel = (container: ContainerSummary) => {
  return container.groupType === "compose" ? container.groupName : "Standalone";
};
