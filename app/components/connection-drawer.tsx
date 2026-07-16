"use client";

import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
  Box,
  Button,
  Divider,
  Drawer,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import type { SettingsDraft } from "./dashboard-types";

type ConnectionDrawerProps = {
  draft: SettingsDraft;
  onChange: (draft: SettingsDraft) => void;
  onClose: () => void;
  onSave: () => void;
  open: boolean;
};

export const ConnectionDrawer = ({ draft, onChange, onClose, onSave, open }: ConnectionDrawerProps) => {
  return (
    <Drawer anchor="right" onClose={onClose} open={open} slotProps={{ paper: { sx: { width: { xs: "100%", sm: 440 } } } }}>
      <Stack sx={{ height: "100%" }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", px: 2.5, py: 2 }}>
          <Box>
            <Typography variant="h2">Docker connection</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Local Docker Engine settings
            </Typography>
          </Box>
          <IconButton aria-label="Close connection settings" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />

        <Stack spacing={2} sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2.5 }}>
          <RadioGroup
            onChange={(event) => onChange({ ...draft, mode: event.target.value as SettingsDraft["mode"] })}
            value={draft.mode}
          >
            <FormControlLabel control={<Radio />} label="Default local Docker setup" value="default" />
            <FormControlLabel control={<Radio />} label="Unix socket path" value="socket" />
            <FormControlLabel control={<Radio />} label="Local TCP host and port" value="tcp" />
          </RadioGroup>

          {draft.mode === "socket" ? (
            <TextField
              label="Socket path"
              onChange={(event) => onChange({ ...draft, socketPath: event.target.value })}
              value={draft.socketPath}
            />
          ) : null}

          {draft.mode === "tcp" ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <TextField
                label="Host"
                onChange={(event) => onChange({ ...draft, host: event.target.value })}
                value={draft.host}
              />
              <TextField
                label="Port"
                onChange={(event) => onChange({ ...draft, port: event.target.value })}
                value={draft.port}
              />
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel id="protocol-label">Protocol</InputLabel>
                <Select
                  label="Protocol"
                  labelId="protocol-label"
                  onChange={(event) => onChange({ ...draft, protocol: event.target.value as "http" })}
                  value={draft.protocol}
                >
                  <MenuItem value="http">HTTP</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          ) : null}

          <Alert severity="info">
            Settings are stored in this browser only. v1 supports default Docker, a local socket path, or local HTTP TCP
            endpoints such as 127.0.0.1:2375.
          </Alert>
        </Stack>

        <Divider />
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", p: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={onSave} variant="contained">
            Save and test
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  );
};
