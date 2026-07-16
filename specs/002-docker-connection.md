# Docker Connection

## Purpose

Detect whether a Docker daemon is reachable and show the user a clear connection state. Support the default local Docker setup plus a compact way to choose a local socket path or local TCP port.

## In Scope

- Server-side Docker daemon info check.
- Connected, loading, unavailable, and error states.
- Display a small daemon summary when connected.
- Connection settings for default, Unix socket, and local TCP modes.
- Persisting the selected connection settings in browser local storage.
- Manual refresh from the UI.

## Out Of Scope

- Full remote host configuration.
- TLS certificate handling.
- Docker contexts.
- Docker login or registry authentication.
- Automatic Docker Desktop/Colima startup.
- Background monitoring beyond simple user-triggered refresh.

## User Flows

- User opens the app while Docker is running and sees a connected state.
- User opens the app while Docker is stopped and sees a Docker unavailable state with a retry option.
- User opens connection settings, chooses a custom socket path, tests it, and saves it locally.
- User opens connection settings, chooses local TCP, enters host and port, tests it, and saves it locally.
- User clicks refresh after starting Docker locally and the app updates to connected.

## API Contract

`GET /api/docker/info`

Accepts optional `x-docker-connection` header containing JSON:

```json
{
  "mode": "default"
}
```

```json
{
  "mode": "socket",
  "socketPath": "/var/run/docker.sock"
}
```

```json
{
  "mode": "tcp",
  "host": "127.0.0.1",
  "port": 2375,
  "protocol": "http"
}
```

Success response:

```json
{
  "connected": true,
  "mode": "default",
  "serverVersion": "string",
  "operatingSystem": "string",
  "containers": 0,
  "images": 0
}
```

Unavailable/error response:

```json
{
  "connected": false,
  "mode": "tcp",
  "message": "Docker is not reachable"
}
```

Invalid connection settings should return `400`:

```json
{
  "connected": false,
  "message": "Invalid Docker connection settings"
}
```

## UI States

- Loading: initial connection check is running.
- Connected: show status chip and daemon summary.
- Settings: show a compact connection settings drawer.
- Unavailable: show calm explanatory message, active connection mode, settings action, and refresh action.
- Error: show concise technical message if the failure is unexpected.

## Error Handling

Treat connection refused, missing socket, and daemon unavailable errors as unavailable states. Validate connection settings server-side before use. For v1 TCP mode, allow only local hosts and `http`; reject non-local hosts, unsupported protocols, and invalid ports. Keep unexpected errors visible but concise.

## Acceptance Criteria

- The app can be opened without Docker running and still renders a usable UI.
- The connection state is visible on the main dashboard.
- The user can switch between default, socket path, and local TCP connection modes.
- Saved connection settings are used by containers and images API calls.
- Refresh retries the Docker info check.
