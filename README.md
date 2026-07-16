# Docker Manager

A compact web console for managing a local Docker environment.

The app is a Next.js React application that manages a local Docker environment through server-side Docker Engine API calls. Browser code never talks to the Docker socket directly. Instead, the UI calls Next.js route handlers, and those route handlers use `dockerode` on the server side.

## Features

- Docker connection status with connected, unavailable, loading, and error states.
- Configurable local Docker connection:
  - Default Docker setup.
  - Custom Unix socket path.
  - Local HTTP TCP host/port, limited to local hosts.
- Container table:
  - One row per container for a simple pagination-ready model.
  - Containers started together are shown under the same project name when Docker provides that information.
  - Basic search, group, and state filters.
- Container details drawer.
  - Environment values with sensitive-looking names are redacted server-side before being sent to the browser.
- Container lifecycle actions:
  - Start.
  - Stop.
  - Restart.
  - Remove with confirmation.
- Read-only image inventory and image details drawer.
- Material UI based operational interface with restrained, UniFi-inspired styling.

## Libraries

- Next.js, React, and TypeScript for the application framework. Next.js was chosen because it keeps the build setup simple while giving the app a clear separation between browser UI and backend route handlers. A separate Node server would also work, but would add another runtime boundary that is not needed for this v1 scope.
- `dockerode` as a compact server-side wrapper around Docker Engine API calls.
- Material UI and MUI Icons for tables, drawers, dialogs, chips, buttons, tabs, layout, and action icons. Material UI was chosen for its built-in enterprise-style interface primitives, especially tables, drawers, dialogs, and status/action components that fit an operational console without building those pieces from scratch.
- Emotion as the styling runtime required by MUI.
- Vitest for the focused unit tests around pure logic.

For simplicity, the app uses Material UI's basic table components. If features such as pagination or bulk actions are needed later, the table can be replaced with a more advanced component that provides those capabilities.

The container list uses Docker's list endpoint without inspecting every container, avoiding an N+1 Docker Engine call pattern. Exact detail-only fields, such as last-started time and redacted environment values, are fetched when a user opens a single container details drawer.

The frontend is split into focused components: `DockerDashboard` owns the shared page state and actions, while separate components render the tables, drawers, confirmation dialog, metrics, and shared controls.

## Run Locally

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Open:

```text
http://localhost:3000
```

Docker Desktop, Colima, or a Linux Docker daemon should be running locally. If Docker is unavailable, the app still opens and shows a retryable unavailable state.

## Verification

Automated coverage is intentionally focused. The included tests cover pure logic around connection validation, environment redaction, and Docker error status mapping. The main verification target remains real Docker behavior rather than broad mocked coverage.

Recommended manual checks:

- Run type checks with `pnpm typecheck`.
- Run the focused test suite with `pnpm test`.
- Start the app with Docker unavailable and confirm the unavailable state is shown with a retry option.
- Start Docker locally and confirm containers and images load from the real Docker Engine.
- Start, stop, restart, and remove a disposable container, then confirm the UI refreshes after each action.
- Trigger an invalid action, such as stopping an already stopped container, and confirm the app surfaces the Docker error.

Good follow-up test coverage would add Docker DTO mapping, Compose label grouping, and route-handler integration checks.

## Docker Connection Options

The default mode lets `dockerode` use the normal local Docker configuration.

The settings drawer can store a local browser preference for:

- `default`
- `socket`, for example `/var/run/docker.sock`
- `tcp`, for example `127.0.0.1:2375` over HTTP

These settings are stored in browser `localStorage` and sent to the local Next.js route handlers with each request. The server validates the settings before creating a Docker client.

Managing Docker on another machine is out of scope. The app focuses on Docker running locally on the same computer as the Next.js server.

## Limitations

- Works with Docker running on the same computer only.
- Cannot open a terminal inside a container.
- Does not show live logs or performance information.
- Images can be viewed, but not downloaded, built, uploaded, or deleted.
- Existing containers can be managed, but new containers cannot be created.
- Focuses on individual containers and images rather than advanced Docker administration.

## Next Steps

- Add logs and stats for selected containers.
- Add image remove and pull flows.
- Add container creation from an existing image.
- Add automatic refresh or polling so the UI updates when Docker becomes unavailable or a container changes state outside the app.
- Improve the connection setup with clearer guidance for common local Docker setups.
- Add tests around Docker DTO mapping and connection validation.
- Add saved table preferences and pagination for larger local environments.

## AI Use And Tradeoffs

AI was used to help plan and implement the app. The implementation is spec-driven so the code remains reviewable and explainable. The main tradeoff is using `dockerode` instead of hand-writing Docker Engine HTTP calls; this keeps the project focused on the interface and product behavior while still making real Docker Engine API calls from the server side.

See `AGENTS.md` and `specs/` for the implementation scope and decisions.
