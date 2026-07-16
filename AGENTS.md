# Docker Manager Agent Guide

## Mission

Build a compact Docker management console. The app should demonstrate real Docker Engine interaction.

## Source Of Truth

- `specs/` contains the product, architecture, feature, interface, and README specifications.
- Keep implementation inside the documented v1 scope unless the specs are intentionally updated first.
- Favor a complete, understandable core over broad partial coverage.

## Agreed Stack

- Next.js, React, and TypeScript for the app framework.
- Next.js App Router route handlers for the server-side API surface.
- `dockerode` for server-side Docker Engine access.
- Material UI for components, layout primitives, dialogs, tables, drawers, chips, tabs, buttons, and theming.
- MUI Icons for action and status iconography.
- Emotion as the styling runtime required by MUI.
- Vitest for focused tests around pure logic.

## Architecture Rules

- The browser must never access the Docker socket or Docker Engine API directly.
- All Docker access must happen in server-only modules or route handlers.
- Keep API responses small and tailored to the UI instead of passing raw Docker objects everywhere.
- Treat local Docker Desktop, Colima, Linux Docker daemon, or explicitly configured local TCP/socket access as the target environment.
- Allow a compact connection settings flow, but do not expand v1 into full remote host, TLS, credential, or context management.
- Surface Docker unavailable states clearly instead of hiding connection errors.

## Product Rules

- Containers are the primary feature.
- Container lists should support grouped presentation for related containers, especially Docker Compose projects detected through labels.
- Images are secondary read-only inventory.
- v1 includes container list, container details, image list, image details, Docker connection state, and container start/stop/restart/remove actions.
- v1 excludes terminal attach, log streaming, live stats, pull/build/create container flows, volumes, networks, Compose orchestration/actions, and full remote Docker host setup.

## UI Rules

- Follow a restrained, UniFi-inspired operational console style.
- Prefer dense but readable tables, calm status chips, clear icon actions, side panels, and confirmation dialogs.
- Use Material UI components before custom primitives.
- Keep visual customization lightweight: theme tokens and composition, not a custom design system.
- Provide loading, empty, error, and unavailable states for every main view.

## Verification Expectations

- Manually verify the unavailable-Docker state.
- With Docker running, verify containers/images load from real Docker Engine calls.
- Verify container actions refresh the UI and show errors when Docker rejects an action.
- Keep the README aligned with the implemented behavior, limitations, and next steps.

## Other rules
- Avoid unnecessary dependencies, and choose implementation clarity over novelty.
