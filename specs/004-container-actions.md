# Container Actions

## Purpose

Allow the user to perform a small set of common container lifecycle actions from the console.

## In Scope

- Start container.
- Stop container.
- Restart container.
- Remove container.
- Confirmation before remove.
- Disable or show progress for an action while it is running.
- Refresh container data after successful action.

## Out Of Scope

- Force-remove controls in v1.
- Pause/unpause.
- Exec/attach.
- Bulk actions.
- Action scheduling or automation.

## User Flows

- User starts a stopped container and sees the list refresh.
- User stops a running container and sees the list refresh.
- User restarts a running container and sees the list refresh.
- User chooses remove, confirms in a dialog, and sees the container disappear after success.
- User sees a clear error when Docker rejects an action.

## API Contract

`POST /api/containers/[id]/start`

`POST /api/containers/[id]/stop`

`POST /api/containers/[id]/restart`

`DELETE /api/containers/[id]`

Success response:

```json
{
  "ok": true
}
```

Error response:

```json
{
  "ok": false,
  "message": "Unable to stop container"
}
```

## UI States

- Idle actions shown as icon buttons or compact buttons.
- Action in progress disables repeated clicks.
- Remove confirmation dialog.
- Success refreshes containers and selected details.
- Error feedback stays near the action area or global notification region.

## Error Handling

Normalize Docker action errors into concise messages. Common cases include container already stopped, container already running, missing container, and Docker unavailable.

## Acceptance Criteria

- Remove cannot happen without confirmation.
- The UI does not allow repeated clicks while an action is pending.
- After each successful action, the visible container state is refreshed.
