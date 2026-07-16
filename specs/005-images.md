# Images

## Purpose

Provide a secondary read-only inventory of local Docker images.

## In Scope

- List local images.
- Show repository/tag, short ID, size, created time, and container count when available.
- Select an image to inspect details.
- Manual refresh.

## Out Of Scope

- Pull image.
- Build image.
- Push image.
- Remove image.
- Registry authentication.
- Vulnerability scanning.

## User Flows

- User opens the Images view and scans local images.
- User selects an image to inspect details.
- User refreshes the image list after Docker changes outside the app.

## API Contract

`GET /api/images`

Returns an array of UI-shaped images:

```json
[
  {
    "id": "string",
    "shortId": "string",
    "repository": "nginx",
    "tag": "latest",
    "size": 12345678,
    "created": "ISO date string",
    "containers": 0
  }
]
```

`GET /api/images/[id]`

Returns selected details:

```json
{
  "id": "string",
  "repoTags": ["nginx:latest"],
  "size": 12345678,
  "created": "ISO date string",
  "architecture": "arm64",
  "os": "linux",
  "dockerVersion": "string"
}
```

## UI States

- Loading.
- Empty image list.
- Error fetching images.
- Selected image detail loading.
- Detail error if inspect fails.

## Error Handling

If an image disappears between list and inspect, show a detail error and allow refresh. Treat Docker unavailable consistently with the connection spec.

## Acceptance Criteria

- Images are clearly read-only in v1.
- Image data is useful but does not distract from the primary container workflow.
