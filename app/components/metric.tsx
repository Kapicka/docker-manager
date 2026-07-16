"use client";

import { Paper, Typography } from "@mui/material";

export const Metric = ({ label, value }: { label: string; value: string }) => {
  return (
    <Paper sx={{ flex: 1, minWidth: 160, px: 2, py: 1.5 }} variant="outlined">
      <Typography color="text.secondary" variant="caption">
        {label}
      </Typography>
      <Typography sx={{ mt: 0.25 }} variant="h2">
        {value}
      </Typography>
    </Paper>
  );
};
