# Interface Design

## Purpose

Define the visual and interaction direction for a compact, UniFi-inspired Docker management console built with Material UI.

## In Scope

- Calm operational dashboard layout.
- Containers as the primary grouped table.
- Images as a secondary tab or section.
- Side panel or drawer for selected details.
- Status chips for connection and resource states.
- Icon buttons for common actions.
- Confirmation dialog for remove.
- Responsive layout for desktop and narrower screens.

## Out Of Scope

- Marketing landing page.
- Heavy illustration, decorative gradients, or oversized hero sections.
- Custom component library.
- Complex animation.

## User Flows

- User scans connection state and resource counts at the top of the app.
- User switches between Containers and Images without losing app context.
- User scans containers in a flat table where each container is one row and project context is shown as row data.
- User narrows the container table with basic search, group, and state filters.
- User opens a detail panel from a table row.
- User uses compact actions from individual container rows or the detail panel.

## API Contract

The UI consumes only the app's local route handlers. Component props should use UI-shaped types rather than raw Docker API objects.

## UI States

- Connected/unavailable status chip.
- Loading indicators that do not shift layout dramatically.
- Individual container-row action states.
- Filtered table state with visible result counts.
- Selected-row state for the open detail panel.
- Empty states inside the relevant table area.
- Error states with retry where useful.
- Pending action state on affected controls.

## Component Composition

- Keep the top-level dashboard component focused on orchestration: active tab, Docker connection state, refresh, selected details, and mutation flow.
- Extract major UI surfaces into named components, especially the containers tab/table, images tab/table, details drawer, and connection settings drawer.
- Prefer small typed props that describe the UI contract for each component instead of passing broad dashboard state through every child.
- Preserve a flat container table model for v1. Show Compose or project context as a table column instead of nested cards or parent rows.
- Implement filters with explicit React state over Material UI table primitives rather than introducing a heavier grid dependency for v1.
- Keep shared UI helpers, such as action buttons, state chips, metadata rows, table empty/loading states, and formatting helpers, reusable when they are used by more than one surface.
- Use arrow-function React components for project components to keep component style consistent and easy to discuss in review or interview walkthroughs.

## Error Handling

Use readable inline alerts or a small notification area for recoverable errors. Avoid modal errors except for confirmation flows.

## Design Direction

- Use Material UI components as the base.
- Use a restrained theme: neutral surfaces, clear borders, modest elevation, and a small accent palette.
- Prefer table density and clear labels over decorative cards.
- Use a flat containers table with one row per container and separate columns for name, state, image, ports, timestamps, grouping, and actions.
- Provide compact table filters for search, group, and state.
- Use chips for state and icon buttons for actions where the icon is familiar.
- Keep detail panels structured with compact metadata groups.

## Acceptance Criteria

- The first screen is the usable Docker console, not a landing page.
- Container rows make multi-container projects easier to scan without hiding individual container actions.
- The implementation demonstrates React composition through separated tab, table, settings/detail drawers, dialog, and shared control components.
- Tables remain readable and controls do not overlap at common desktop and mobile widths.
- The UI feels like an operational tool rather than a marketing site.
