# Product Brief

## Purpose

Define the v1 product scope for a compact Docker Manager built for the Ubiquity Compute Front-end Engineer home assignment.

## In Scope

- A React-based console that manages a local Docker environment through real Docker Engine calls.
- Local Docker connection status, optional local connection settings, and useful unavailable/error states.
- Container list with grouped presentation, selected container details, and container actions.
- Image list and selected image details.
- A restrained, UniFi-inspired operational UI.
- README documentation covering implemented features, limitations, next steps, setup, and tradeoffs.

## Out Of Scope

- Full remote Docker host configuration, TLS certificates, Docker contexts, or credential management.
- Browser-direct Docker socket or Docker Engine access.
- Attach/terminal sessions, live logs, live stats, pull/build/create flows, volumes, networks, Compose orchestration/actions, and swarm features.
- Production deployment hardening.

## User Flows

- User opens the app and immediately sees whether local Docker is reachable.
- User can keep the default Docker connection or configure a local socket path / local TCP host and port.
- User reviews all local containers, including stopped containers, with related containers grouped when possible.
- User selects a container to inspect details.
- User starts, stops, restarts, or removes a container from the console.
- User reviews local images and inspects image metadata.
- User reads the README to understand the feature choices and limitations.

## API Contract

The app must expose a small local API through Next.js route handlers. The browser calls only these route handlers, and the route handlers call Docker through server-side code.

## UI States

- Loading while the app checks Docker and fetches data.
- Connected when Docker is reachable.
- Unavailable when Docker is not running or cannot be reached with the active connection settings.
- Empty when there are no containers or images to show.
- Error when a list, detail, or action request fails.

## Error Handling

Connection and action errors should be visible, concise, and recoverable through retry or refresh. Do not fail silently.

## Acceptance Criteria

- The implemented app makes real API calls against a local Docker daemon.
- The app remains small enough to explain as a 3-4 hour homework project.
- The README clearly explains the implemented scope, limitations, next steps, setup, and AI-assisted tradeoffs.
