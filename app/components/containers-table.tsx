"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import StopIcon from "@mui/icons-material/Stop";
import {
  Box,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import type { ContainerAction, PendingAction } from "./dashboard-types";
import { ActionButton, StatusChip, TableFilterBar, TableStatus } from "./shared-controls";
import { getContainerGroupLabel, isPending } from "../lib/container-table-utils";
import { formatDate, formatStateLabel } from "../lib/formatters";
import type { ContainerGroup, ContainerSummary } from "../lib/types";

type ContainersTableProps = {
  groups: ContainerGroup[];
  loading: boolean;
  onAction: (container: ContainerSummary, action: ContainerAction) => Promise<void>;
  onRemove: (container: ContainerSummary) => void;
  onSelect: (id: string) => Promise<void>;
  pendingAction: PendingAction | null;
  selectedContainerId: string | null;
};

export const ContainersTable = ({
  groups,
  loading,
  onAction,
  onRemove,
  onSelect,
  pendingAction,
  selectedContainerId
}: ContainersTableProps) => {
  const containers = groups.flatMap((group) => group.containers);
  const [groupFilter, setGroupFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [query, setQuery] = useState("");
  const groupOptions = useMemo(() => Array.from(new Set(containers.map(getContainerGroupLabel))).sort(), [containers]);
  const stateOptions = useMemo(
    () => Array.from(new Set(containers.map((container) => container.state).filter(Boolean))).sort(),
    [containers]
  );
  const selectFilters = [
    {
      allLabel: "All groups",
      id: "container-group",
      label: "Group",
      minWidth: 180,
      onChange: setGroupFilter,
      options: groupOptions.map((group) => ({ label: group, value: group })),
      value: groupFilter
    },
    {
      allLabel: "All states",
      id: "container-state",
      label: "State",
      minWidth: 160,
      onChange: setStateFilter,
      options: stateOptions.map((state) => ({ label: formatStateLabel(state), value: state })),
      value: stateFilter
    }
  ];
  const filteredContainers = useMemo(
    () =>
      containers.filter((container) => {
        const normalizedQuery = query.trim().toLowerCase();
        const groupLabel = getContainerGroupLabel(container);
        const matchesGroup = groupFilter === "all" || groupLabel === groupFilter;
        const matchesState = stateFilter === "all" || container.state === stateFilter;
        const matchesQuery =
          normalizedQuery.length === 0 ||
          [container.name, container.shortId, container.image, groupLabel, container.ports.join(" "), container.state]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery);

        return matchesGroup && matchesState && matchesQuery;
      }),
    [containers, groupFilter, query, stateFilter]
  );
  const hasActiveFilters = groupFilter !== "all" || stateFilter !== "all" || query.trim().length > 0;

  if (loading) {
    return <TableStatus message="Loading containers..." />;
  }

  if (containers.length === 0) {
    return <TableStatus message="No containers found." />;
  }

  return (
    <Box>
      <TableFilterBar
        hasActiveFilters={hasActiveFilters}
        onQueryChange={setQuery}
        onReset={() => {
          setGroupFilter("all");
          setStateFilter("all");
          setQuery("");
        }}
        query={query}
        resultCount={filteredContainers.length}
        searchLabel="Search containers"
        selectFilters={selectFilters}
        totalCount={containers.length}
      />

      {filteredContainers.length === 0 ? (
        <TableStatus message="No containers match the current filters." />
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell sx={{ width: 120 }}>State</TableCell>
                <TableCell>Container ID</TableCell>
                <TableCell>Group</TableCell>
                <TableCell>Image</TableCell>
                <TableCell>Ports</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredContainers.map((container) => (
                <ContainerRow
                  container={container}
                  key={container.id}
                  onAction={onAction}
                  onRemove={onRemove}
                  onSelect={onSelect}
                  pendingAction={pendingAction}
                  selected={selectedContainerId === container.id}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

const ContainerRow = ({
  container,
  onAction,
  onRemove,
  onSelect,
  pendingAction,
  selected
}: {
  container: ContainerSummary;
  onAction: (container: ContainerSummary, action: ContainerAction) => Promise<void>;
  onRemove: (container: ContainerSummary) => void;
  onSelect: (id: string) => Promise<void>;
  pendingAction: PendingAction | null;
  selected: boolean;
}) => {
  const running = container.state === "running";

  return (
    <TableRow hover onClick={() => void onSelect(container.id)} selected={selected} sx={{ cursor: "pointer" }}>
      <TableCell>
        <Typography sx={{ fontWeight: 650 }}>{container.name}</Typography>
      </TableCell>
      <TableCell>
        <StatusChip state={container.state} />
      </TableCell>
      <TableCell>
        <Typography color="text.secondary" variant="body2">
          {container.shortId}
        </Typography>
      </TableCell>
      <TableCell>
        <Chip label={container.groupType === "compose" ? container.groupName : "Standalone"} size="small" variant="outlined" />
      </TableCell>
      <TableCell>{container.image}</TableCell>
      <TableCell>{container.ports.length ? container.ports.join(", ") : "None"}</TableCell>
      <TableCell>{container.status}</TableCell>
      <TableCell>{formatDate(container.created)}</TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: "flex-end" }}>
          <ActionButton
            disabled={running}
            icon={<PlayArrowIcon />}
            label="Start"
            loading={isPending(pendingAction, container.id, "start")}
            onClick={() => void onAction(container, "start")}
          />
          <ActionButton
            disabled={!running}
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
          <ActionButton
            color="error"
            icon={<DeleteOutlineIcon />}
            label="Remove"
            loading={isPending(pendingAction, container.id, "remove")}
            onClick={() => onRemove(container)}
          />
        </Stack>
      </TableCell>
    </TableRow>
  );
};
