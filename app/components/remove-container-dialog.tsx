"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import type { ContainerAction, PendingAction } from "./dashboard-types";
import { isPending } from "../lib/container-table-utils";
import type { ContainerSummary } from "../lib/types";

type RemoveContainerDialogProps = {
  onClose: () => void;
  onRemove: (container: ContainerSummary, action: ContainerAction) => Promise<void>;
  pendingAction: PendingAction | null;
  removeTarget: ContainerSummary | null;
};

export const RemoveContainerDialog = ({ onClose, onRemove, pendingAction, removeTarget }: RemoveContainerDialogProps) => {
  const removing = removeTarget ? isPending(pendingAction, removeTarget.id, "remove") : false;

  return (
    <Dialog onClose={onClose} open={Boolean(removeTarget)}>
      <DialogTitle>Remove container?</DialogTitle>
      <DialogContent>
        <Typography>
          This will remove <strong>{removeTarget?.name}</strong>. The action cannot be undone from this app.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          color="error"
          disabled={!removeTarget || removing}
          onClick={() => {
            if (removeTarget) {
              void onRemove(removeTarget, "remove");
            }
          }}
          startIcon={removing ? <CircularProgress size={16} /> : <DeleteOutlineIcon />}
          variant="contained"
        >
          Remove
        </Button>
      </DialogActions>
    </Dialog>
  );
};
