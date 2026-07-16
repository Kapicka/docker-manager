# Containers

## Purpose

Provide the primary Docker Manager workflow: list local containers, expose project/group context, filter the list, run individual actions, and inspect one container in detail.

## In Scope

- List running and stopped containers.
- Detect related containers from Docker metadata and show the group/project as a table column.
- Show container name, state, status/detail text, image, created time, ports, and short ID in the list.
- Fetch exact last-started time only in the selected container details view.
- Filter containers by text search, group, and state.
- Select a container to open details.
- Show useful container metadata in a side panel or detail area.
- Manual refresh.

## Out Of Scope

- Container creation.
- Compose project management or group-level Compose actions.
- Log streaming.
- Interactive attach or shell.
- Live stats.
- Editing container configuration.
- Bulk container actions.

## User Flows

- User opens the dashboard and scans all containers.
- User filters the table by search text, group, or state.
- User selects an individual container row to inspect details.
- User refreshes the list after changing Docker outside the app.

## API Contract

`GET /api/containers`

Returns an array of UI-shaped container groups. Use Docker labels as the primary grouping source, especially `com.docker.compose.project`. Containers without a recognized grouping label should appear in a synthetic single-container group.

```json
[
  {
    "id": "project:my-app",
    "name": "my-app",
    "type": "compose",
    "containerCount": 2,
    "runningCount": 1,
    "stoppedCount": 1,
    "containers": [
      {
        "id": "string",
        "shortId": "string",
        "name": "string",
        "image": "string",
        "state": "running",
        "status": "Up 2 minutes",
        "created": "ISO date string",
        "ports": ["80:8080/tcp"],
        "groupName": "my-app",
        "groupType": "compose"
      }
    ]
  }
]
```

`GET /api/containers/[id]`

Returns selected details:

```json
{
  "id": "string",
  "name": "string",
  "image": "string",
  "state": "running",
  "status": "Up 2 minutes",
  "created": "ISO date string",
  "lastStarted": "ISO date string",
  "ports": ["80:8080/tcp"],
  "mounts": ["source:destination"],
  "environment": ["KEY=value"],
  "command": "string"
}
```

## UI States

- Loading table skeleton or progress state.
- Empty container list.
- Filtered empty state when no rows match.
- Selected row state.
- Actions appear on individual container rows.
- Error fetching containers.
- Selected row/detail loading.
- Detail error if inspect fails.

## Error Handling

If listing fails because Docker is unavailable, coordinate with the connection state. If inspecting fails because the container disappeared, show a clear detail error and allow refresh.

## Acceptance Criteria

- Stopped containers are visible, not only running containers.
- Related containers show Compose project context when labels are available.
- Ungrouped containers still appear clearly as standalone rows.
- Container rows are readable and action-ready.
- Filters and row actions remain understandable without adding a heavier grid dependency.
- Selecting a container shows details without navigating away from the main workflow.
