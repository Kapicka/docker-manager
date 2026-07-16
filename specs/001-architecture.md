# Architecture

## Purpose

Define the technical structure and library choices for the Docker Manager.

## In Scope

- Next.js App Router with React and TypeScript.
- Server-side Docker access through `dockerode`.
- Browser-to-route-handler fetch calls.
- Optional user-provided local Docker connection options.
- Material UI for the application interface.
- Small typed DTOs between route handlers and the UI.

## Out Of Scope

- Direct browser access to Docker Engine.
- Exposing the Docker socket or Docker Engine directly to the browser.
- Full remote host management, TLS certificate handling, or Docker context switching.
- Large client state libraries or runtime validation frameworks.
- A separate backend service for v1.

## User Flows

- Browser requests `/api/docker`-style local endpoints.
- Route handlers call server-only Docker helpers.
- Docker helpers use `dockerode` to call the local Docker Engine.
- If the user configured a connection, route handlers validate those options before constructing the Docker client.
- Route handlers return UI-shaped JSON.
- React components render state and explicitly refresh after mutations.

## API Contract

Use route handlers for:

- `GET /api/docker/info` for connection and daemon summary.
- `GET /api/containers` for container list.
- `GET /api/containers/[id]` for container details.
- `POST /api/containers/[id]/start` to start a container.
- `POST /api/containers/[id]/stop` to stop a container.
- `POST /api/containers/[id]/restart` to restart a container.
- `DELETE /api/containers/[id]` to remove a container.
- `GET /api/images` for image list.
- `GET /api/images/[id]` for image details.

All mutation routes should return success JSON or a concise error response. Guard required route params with simple checks.

Docker routes may accept an optional `x-docker-connection` request header containing JSON for the active connection settings:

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

For v1, TCP settings should be limited to local hosts such as `localhost`, `127.0.0.1`, and `::1`. Reject invalid modes, empty socket paths, invalid ports, unsupported protocols, and non-local TCP hosts with a clear `400` response.

## Library Choices

- Next.js, React, and TypeScript: app framework, UI rendering, and type safety.
- `dockerode`: server-side Docker Engine client listed by Docker as a NodeJS unofficial library.
- Material UI: well-known component set for tables, drawers, dialogs, buttons, tabs, chips, menus, and layout.
- MUI Icons: action and status iconography.
- Emotion: required MUI styling runtime.
- Vitest: focused tests for pure logic where coverage is useful within the v1 scope.

Do not add SWR or Zod in v1. Plain `fetch`, local React state, typed helpers, and simple route guards are enough for this scope.

## UI States

The architecture must support loading, connected, unavailable, connection-settings, empty, selected-detail, mutation-in-progress, and error states without adding global state management.

## Frontend Composition

- Keep `DockerDashboard` as the stateful orchestration component rather than a home for every table, drawer, dialog, helper, and formatter.
- Separate the containers tab/table, images tab/table, details drawer, connection settings drawer, and shared controls into focused components as the implementation grows.
- Use arrow-function React components for app components to keep the component style consistent and easy to explain in an interview walkthrough.
- Keep server-only Docker helpers and browser UI components separated; component extraction must not introduce `dockerode` into client code.

## Error Handling

Route handlers should normalize Docker errors into small JSON responses with appropriate HTTP status codes. The frontend should show those errors in the relevant view or action feedback area.

## Acceptance Criteria

- No client component imports `dockerode`.
- No browser code opens a direct socket or network connection to Docker Engine.
- Route handlers are the only bridge between the frontend and Docker.
- User-provided connection settings are validated server-side before use.
- Dependencies remain explainable in the README.
