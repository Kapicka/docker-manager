"use client";

import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import StopIcon from "@mui/icons-material/Stop";
import { Box, CircularProgress, Divider, Drawer, IconButton, Stack, Typography } from "@mui/material";
import type { ContainerAction, PendingAction } from "./dashboard-types";
import { ActionButton, Metadata, StatusChip } from "./shared-controls";
import { isPending } from "../lib/container-table-utils";
import { formatBytes, formatDate } from "../lib/formatters";
import type { ContainerDetails, ContainerSummary, ImageDetails } from "../lib/types";

type DetailsDrawerProps = {
  container: ContainerDetails | null;
  detailLoading: boolean;
  image: ImageDetails | null;
  onAction: (container: ContainerSummary, action: ContainerAction) => Promise<void>;
  onClose: () => void;
  onRemove: (container: ContainerSummary) => void;
  pendingAction: PendingAction | null;
  selectedContainerId: string | null;
  selectedImageId: string | null;
};

export const DetailsDrawer = ({
  container,
  detailLoading,
  image,
  onAction,
  onClose,
  onRemove,
  pendingAction,
  selectedContainerId,
  selectedImageId
}: DetailsDrawerProps) => {
  const open = Boolean(selectedContainerId || selectedImageId);

  return (
    <Drawer anchor="right" onClose={onClose} open={open} slotProps={{ paper: { sx: { width: { xs: "100%", sm: 460 } } } }}>
      <Stack spacing={2} sx={{ p: 2.5 }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h2">{selectedContainerId ? "Container details" : "Image details"}</Typography>
          <IconButton aria-label="Close details" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>

        {detailLoading ? (
          <Stack spacing={1.5} sx={{ alignItems: "center", py: 5 }}>
            <CircularProgress />
            <Typography color="text.secondary">Loading details...</Typography>
          </Stack>
        ) : null}

        {!detailLoading && container ? (
          <Stack spacing={2}>
            <Box>
              <Typography variant="h2">{container.name}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {container.id}
              </Typography>
            </Box>
            <StatusChip state={container.state} />
            <Stack direction="row" spacing={0.75}>
              <ActionButton
                disabled={container.state === "running"}
                icon={<PlayArrowIcon />}
                label="Start"
                loading={isPending(pendingAction, container.id, "start")}
                onClick={() => void onAction(container, "start")}
              />
              <ActionButton
                disabled={container.state !== "running"}
                icon={<StopIcon />}
                label="Stop"
                loading={isPending(pendingAction, container.id, "stop")}
                onClick={() => void onAction(container, "stop")}
              />
              <ActionButton
                icon={<RestartAltIcon />}
                label="Restart"
                loading={isPending(pendingAction, container.id, "restart")}
                onClick={() => void onAction(container, "restart")}
              />
              <ActionButton color="error" icon={<DeleteOutlineIcon />} label="Remove" onClick={() => onRemove(container)} />
            </Stack>
            <Divider />
            <Metadata label="Status" value={container.status || container.state} />
            <Metadata label="Image" value={container.image} />
            <Metadata label="Last started" value={formatDate(container.lastStarted)} />
            <Metadata label="Created" value={formatDate(container.created)} />
            <Metadata label="Ports" value={container.ports.length ? container.ports.join(", ") : "None"} />
            <Metadata label="Mounts" value={container.mounts.length ? container.mounts.join("\n") : "None"} multiline />
            <Metadata label="Command" value={container.command || "None"} />
            <Metadata label="Environment" value={container.environment.length ? container.environment.join("\n") : "None"} multiline />
          </Stack>
        ) : null}

        {!detailLoading && image ? (
          <Stack spacing={2}>
            <Box>
              <Typography variant="h2">{image.repoTags[0] ?? image.id}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {image.id}
              </Typography>
            </Box>
            <Divider />
            <Metadata label="Tags" value={image.repoTags.length ? image.repoTags.join("\n") : "None"} multiline />
            <Metadata label="Size" value={formatBytes(image.size)} />
            <Metadata label="Created" value={formatDate(image.created)} />
            <Metadata label="OS" value={image.os} />
            <Metadata label="Architecture" value={image.architecture} />
            <Metadata label="Docker version" value={image.dockerVersion} />
          </Stack>
        ) : null}
      </Stack>
    </Drawer>
  );
};
