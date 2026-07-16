"use client";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import RefreshIcon from "@mui/icons-material/Refresh";
import SettingsIcon from "@mui/icons-material/Settings";
import StorageIcon from "@mui/icons-material/Storage";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConnectionDrawer } from "./connection-drawer";
import { ContainersTable } from "./containers-table";
import type { ActiveTab, ContainerAction, PendingAction } from "./dashboard-types";
import { DetailsDrawer } from "./details-drawer";
import { ImagesTable } from "./images-table";
import { Metric } from "./metric";
import { RemoveContainerDialog } from "./remove-container-dialog";
import {
  DEFAULT_CONNECTION,
  draftToSettings,
  getConnectionLabel,
  loadSavedConnection,
  saveConnection,
  settingsToDraft
} from "../lib/connection-settings";
import { getErrorMessage } from "../lib/formatters";
import { isDockerUnavailableApiError, requestContainerAction, requestDockerInfo, requestJson } from "../lib/client-api";
import type {
  ContainerDetails,
  ContainerGroup,
  ContainerSummary,
  DockerConnectionSettings,
  DockerInfoResponse,
  ImageDetails,
  ImageSummary
} from "../lib/types";

export const DockerDashboard = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("containers");
  const [connection, setConnection] = useState<DockerConnectionSettings>(DEFAULT_CONNECTION);
  const [connectionDraft, setConnectionDraft] = useState(settingsToDraft(DEFAULT_CONNECTION));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dockerInfo, setDockerInfo] = useState<DockerInfoResponse | null>(null);
  const [containerGroups, setContainerGroups] = useState<ContainerGroup[]>([]);
  const [images, setImages] = useState<ImageSummary[]>([]);
  const [selectedContainerId, setSelectedContainerId] = useState<string | null>(null);
  const [selectedContainer, setSelectedContainer] = useState<ContainerDetails | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageDetails | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ContainerSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSavedConnection();
    setConnection(saved);
    setConnectionDraft(settingsToDraft(saved));
  }, []);

  const clearSelectedDetails = useCallback(() => {
    setSelectedContainerId(null);
    setSelectedContainer(null);
    setSelectedImageId(null);
    setSelectedImage(null);
  }, []);

  const refresh = useCallback(
    async (settings = connection) => {
      setLoading(true);
      setError(null);

      try {
        const info = await requestDockerInfo(settings);
        setDockerInfo(info);

        if (!info.connected) {
          setContainerGroups([]);
          setImages([]);
          return info;
        }

        const [containersResult, imagesResult] = await Promise.all([
          requestJson<ContainerGroup[]>("/api/containers", settings),
          requestJson<ImageSummary[]>("/api/images", settings)
        ]);

        setContainerGroups(containersResult);
        setImages(imagesResult);
        return info;
      } catch (refreshError) {
        setError(getErrorMessage(refreshError));
        setDockerInfo(null);
        setContainerGroups([]);
        setImages([]);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [connection]
  );

  const handleActionAvailabilityFailure = useCallback(
    async (message: string) => {
      const info = await refresh(connection);

      if (!info?.connected) {
        setRemoveTarget(null);
        clearSelectedDetails();
        setError(message);
        return true;
      }

      return false;
    },
    [clearSelectedDetails, connection, refresh]
  );

  useEffect(() => {
    void refresh(connection);
  }, [connection, refresh]);

  const loadContainerDetails = useCallback(
    async (containerId: string) => {
      setSelectedContainerId(containerId);
      setSelectedImageId(null);
      setSelectedImage(null);
      setDetailLoading(true);
      setError(null);

      try {
        setSelectedContainer(await requestJson<ContainerDetails>(`/api/containers/${encodeURIComponent(containerId)}`, connection));
      } catch (detailError) {
        setSelectedContainer(null);
        setError(getErrorMessage(detailError));
      } finally {
        setDetailLoading(false);
      }
    },
    [connection]
  );

  const loadImageDetails = useCallback(
    async (imageId: string) => {
      setSelectedImageId(imageId);
      setSelectedContainerId(null);
      setSelectedContainer(null);
      setDetailLoading(true);
      setError(null);

      try {
        setSelectedImage(await requestJson<ImageDetails>(`/api/images/${encodeURIComponent(imageId)}`, connection));
      } catch (detailError) {
        setSelectedImage(null);
        setError(getErrorMessage(detailError));
      } finally {
        setDetailLoading(false);
      }
    },
    [connection]
  );

  const runAction = useCallback(
    async (container: ContainerSummary, action: ContainerAction) => {
      setPendingAction({ id: container.id, action });
      setError(null);

      try {
        await requestContainerAction(container.id, action, connection);

        setRemoveTarget(null);
        await refresh(connection);

        if (selectedContainerId === container.id && action !== "remove") {
          await loadContainerDetails(container.id);
        }

        if (action === "remove" && selectedContainerId === container.id) {
          setSelectedContainerId(null);
          setSelectedContainer(null);
        }
      } catch (actionError) {
        if (
          isDockerUnavailableApiError(actionError) &&
          (await handleActionAvailabilityFailure(
            `Docker became unavailable while trying to ${action} ${container.name}. Start Docker and retry.`
          ))
        ) {
          return;
        }

        setError(getErrorMessage(actionError));
      } finally {
        setPendingAction(null);
      }
    },
    [connection, handleActionAvailabilityFailure, loadContainerDetails, refresh, selectedContainerId]
  );

  const applyConnectionSettings = () => {
    const nextConnection = draftToSettings(connectionDraft);
    setConnection(nextConnection);
    setSettingsOpen(false);
    saveConnection(nextConnection);
  };

  const openConnectionSettings = () => {
    setConnectionDraft(settingsToDraft(connection));
    setSettingsOpen(true);
  };

  const connectionLabel = getConnectionLabel(connection);
  const totalContainers = useMemo(
    () => containerGroups.reduce((total, group) => total + group.containerCount, 0),
    [containerGroups]
  );
  const runningContainers = useMemo(
    () => containerGroups.reduce((total, group) => total + group.runningCount, 0),
    [containerGroups]
  );

  return (
    <Box sx={{ minHeight: "100vh", px: { xs: 2, md: 4 }, py: 3 }}>
      <Stack spacing={2.5} sx={{ mx: "auto", maxWidth: 1440 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography component="h1" variant="h1">
              Docker Manager
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Local containers and images through the Docker Engine API
            </Typography>
          </Box>

          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
            <Chip
              color={dockerInfo?.connected ? "success" : "error"}
              icon={dockerInfo?.connected ? <CheckCircleIcon /> : <ErrorOutlineIcon />}
              label={dockerInfo?.connected ? "Docker connected" : "Docker unavailable"}
              variant="outlined"
            />
            <Chip label={connectionLabel} variant="outlined" />
            <Tooltip title="Connection settings">
              <IconButton
                aria-label="Connection settings"
                onClick={openConnectionSettings}
              >
                <SettingsIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Refresh">
              <span>
                <IconButton aria-label="Refresh Docker data" disabled={loading} onClick={() => void refresh()}>
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        {error ? (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        ) : null}

        {dockerInfo && !dockerInfo.connected ? (
          <Alert
            action={
              <Stack direction="row" spacing={1}>
                <Button color="inherit" onClick={openConnectionSettings} size="small" sx={{ cursor: "pointer" }}>
                  Settings
                </Button>
                <Button color="inherit" onClick={() => void refresh()} size="small" sx={{ cursor: "pointer" }}>
                  Retry
                </Button>
              </Stack>
            }
            severity="warning"
          >
            {dockerInfo.message}
          </Alert>
        ) : null}

        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
          <Metric label="Containers" value={String(totalContainers)} />
          <Metric label="Running" value={String(runningContainers)} />
          <Metric label="Images" value={String(images.length)} />
          <Metric label="Daemon" value={dockerInfo?.connected ? dockerInfo.serverVersion : "Offline"} />
        </Stack>

        <Paper>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1}
            sx={{
              alignItems: { xs: "stretch", md: "center" },
              borderBottom: "1px solid",
              borderColor: "divider",
              justifyContent: "space-between",
              px: 2
            }}
          >
            <Tabs value={activeTab} onChange={(_, value: ActiveTab) => setActiveTab(value)}>
              <Tab icon={<StorageIcon />} iconPosition="start" label="Containers" value="containers" />
              <Tab icon={<Inventory2Icon />} iconPosition="start" label="Images" value="images" />
            </Tabs>
          </Stack>

          {activeTab === "containers" ? (
            <ContainersTable
              groups={containerGroups}
              loading={loading}
              onAction={runAction}
              onRemove={setRemoveTarget}
              onSelect={loadContainerDetails}
              pendingAction={pendingAction}
              selectedContainerId={selectedContainerId}
            />
          ) : (
            <ImagesTable images={images} loading={loading} onSelect={loadImageDetails} selectedImageId={selectedImageId} />
          )}
        </Paper>
      </Stack>

      <DetailsDrawer
        container={selectedContainer}
        detailLoading={detailLoading}
        image={selectedImage}
        onAction={runAction}
        onClose={() => {
          setSelectedContainerId(null);
          setSelectedContainer(null);
          setSelectedImageId(null);
          setSelectedImage(null);
        }}
        onRemove={setRemoveTarget}
        pendingAction={pendingAction}
        selectedContainerId={selectedContainerId}
        selectedImageId={selectedImageId}
      />

      <ConnectionDrawer
        draft={connectionDraft}
        onChange={setConnectionDraft}
        onClose={() => setSettingsOpen(false)}
        onSave={applyConnectionSettings}
        open={settingsOpen}
      />

      <RemoveContainerDialog
        onClose={() => setRemoveTarget(null)}
        onRemove={runAction}
        pendingAction={pendingAction}
        removeTarget={removeTarget}
      />
    </Box>
  );
};
