# README Deliverable

## Purpose

Define the README content required for the homework submission.

## In Scope

- Project overview.
- Implemented features.
- Limitations.
- Next steps.
- Setup and run instructions.
- Docker connection options.
- Architecture and library tradeoffs.
- AI-use note.

## Out Of Scope

- Long tutorial content.
- Production deployment guide.
- Exhaustive Docker Engine API documentation.

## User Flows

- Reviewer opens the README and quickly understands what was built.
- Reviewer can run the app locally.
- Reviewer can see why Next.js route handlers and `dockerode` were chosen.
- Reviewer can see how to use the default Docker connection or configure a local socket/TCP connection.
- Reviewer can see what was intentionally excluded due to the 3-4 hour scope.

## API Contract

The README should list the main local API route groups at a high level:

- Docker connection/info.
- Containers list/detail/actions.
- Images list/detail.

It does not need to document every implementation detail once the code exists.

## UI States

The README should mention that the app includes loading, empty, Docker unavailable, and action error states.

## Error Handling

Document that Docker must be running locally or reachable through the configured local socket/TCP settings, and that the app shows an unavailable state when it cannot reach the daemon.

## Acceptance Criteria

- README includes implemented features, limitations, next steps, and run steps.
- README explains that browser code does not access Docker directly.
- README explains that `dockerode` is used server-side as a compact wrapper around Docker Engine API calls.
- README explains the supported connection modes: default, socket path, and local TCP host/port.
- README states that managing Docker on another machine is out of scope and that the app focuses on local Docker.
- README notes that SWR and Zod were intentionally avoided to keep the app compact and explainable.
- README notes that Vitest is used for the focused unit tests.
- README includes an AI-use/tradeoff note consistent with the assignment.
