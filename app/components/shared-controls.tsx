"use client";

import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from "@mui/material";
import type { ReactNode } from "react";
import { formatStateLabel } from "../lib/formatters";
import type { ContainerState } from "../lib/types";

export type TableFilterOption = {
  label: string;
  value: string;
};

export type TableSelectFilter = {
  allLabel: string;
  id: string;
  label: string;
  minWidth?: number;
  onChange: (value: string) => void;
  options: TableFilterOption[];
  value: string;
};

export const ActionButton = ({
  color,
  disabled,
  icon,
  label,
  loading,
  onClick
}: {
  color?: "error";
  disabled?: boolean;
  icon: ReactNode;
  label: string;
  loading?: boolean;
  onClick: () => void;
}) => {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          aria-label={label}
          color={color}
          disabled={disabled || loading}
          onClick={(event) => {
            event.stopPropagation();
            onClick();
          }}
          size="small"
        >
          {loading ? <CircularProgress size={18} /> : icon}
        </IconButton>
      </span>
    </Tooltip>
  );
};

export const StatusChip = ({ state }: { state: ContainerState }) => {
  const normalizedState = state.toLowerCase();
  const color =
    normalizedState === "running"
      ? "success"
      : normalizedState === "exited"
        ? "default"
        : normalizedState === "paused"
          ? "secondary"
          : normalizedState === "created"
            ? "info"
            : normalizedState === "dead" || normalizedState === "removing"
              ? "error"
              : "warning";

  return <Chip color={color} label={formatStateLabel(state)} size="small" variant="outlined" />;
};

export const Metadata = ({ label, multiline, value }: { label: string; multiline?: boolean; value: string }) => {
  return (
    <Box>
      <Typography color="text.secondary" variant="caption">
        {label}
      </Typography>
      <Typography sx={{ mt: 0.25, whiteSpace: multiline ? "pre-wrap" : "normal", wordBreak: "break-word" }}>
        {value}
      </Typography>
    </Box>
  );
};

export const TableStatus = ({ message }: { message: string }) => {
  return (
    <Stack spacing={1} sx={{ alignItems: "center", justifyContent: "center", minHeight: 260 }}>
      <Typography color="text.secondary">{message}</Typography>
    </Stack>
  );
};

export const TableFilterBar = ({
  hasActiveFilters,
  onQueryChange,
  onReset,
  query,
  resultCount,
  searchLabel,
  selectFilters = [],
  totalCount
}: {
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onReset: () => void;
  query: string;
  resultCount: number;
  searchLabel: string;
  selectFilters?: TableSelectFilter[];
  totalCount: number;
}) => {
  return (
    <Stack
      direction={{ xs: "column", lg: "row" }}
      spacing={1.25}
      sx={{ alignItems: { xs: "stretch", lg: "center" }, borderBottom: "1px solid", borderColor: "divider", p: 2 }}
    >
      <TextField
        label={searchLabel}
        onChange={(event) => onQueryChange(event.target.value)}
        size="small"
        sx={{ minWidth: { xs: "100%", lg: 260 } }}
        value={query}
      />
      {selectFilters.map((filter) => {
        const labelId = `${filter.id}-filter-label`;

        return (
          <FormControl key={filter.id} size="small" sx={{ minWidth: filter.minWidth ?? 160 }}>
            <InputLabel id={labelId}>{filter.label}</InputLabel>
            <Select
              label={filter.label}
              labelId={labelId}
              onChange={(event) => filter.onChange(String(event.target.value))}
              value={filter.value}
            >
              <MenuItem value="all">{filter.allLabel}</MenuItem>
              {filter.options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      })}
      {hasActiveFilters ? (
        <Button onClick={onReset} size="small">
          Reset filters
        </Button>
      ) : null}
      <Typography color="text.secondary" sx={{ ml: { lg: "auto" } }} variant="body2">
        Showing {resultCount} of {totalCount}
      </Typography>
    </Stack>
  );
};
