# Mock GraphQL Sync Response Service

## Purpose

A standalone HTTP service that mimics the third-party GraphQL endpoint consumed by `sync-layer-server-libot`. It lets us deploy the sync service to dev/staging without depending on the real third-party - the sync server can complete its initial sync (`SYNCING -> READY`) and continue polling without errors.

## How the sync service talks to it

`sync-layer-server-libot` sends an HTTP `POST` to `<thirdPartyBaseUrl>/graphql` for each layer page.

### Request

**Body** (GraphQL):

```json
{ "query": "query { obstacles { id geom properties } }" }
```

The root field is the **layer name** (e.g. `obstacles`, `roads`). Pagination and identification are passed as headers, not GraphQL variables.

**Headers**:

| Header                | Purpose                                         | Example                  |
| --------------------- | ----------------------------------------------- | ------------------------ |
| `Content-Type`        | JSON body                                       | `application/json`       |
| `reality-id`          | Which "reality" to query (e.g. prod = 0)        | `0`                      |
| `requesting-sys`      | Calling system identifier                       | `sync-layer-server_prod` |
| `requesting-sys-name` | Calling system display name                     | `sync-layer-server`      |
| `sequence`            | Opaque page cursor; `"0"` on the very first call | `"0"`                    |
| `page-size`           | Max records per page                            | `1000`                   |
| `Authorization`       | Auth token (passthrough)                        | `Bearer ...`             |
| `use-Delete-Entities` | Whether to include deprecated ids               | `true`                   |

### Response

```json
{
  "data": {
    "obstacles": [
      {
        "id": "obstacles-mock-obj-1",
        "geom": { "type": "Point", "coordinates": [34.7818, 32.0853] },
        "properties": { "source": "mock-graphql-sync-response-service" }
      }
    ]
  },
  "extensions": {
    "sequence": "1",
    "fetchedEntitiesCount": 1,
    "deletedEntitiesCount": 0,
    "deletedEntitiesIds": []
  }
}
```

The sync service uses `extensions.sequence` as the cursor for the next call and uses `fetchedEntitiesCount === 0` as the signal that the layer is fully caught up.

## Mock behavior

The mock keys its response off the `sequence` header and the layer name extracted from the query body:

- **First call** (`sequence: "0"`) - returns **1 fixed mock object** for the requested layer with `extensions.sequence = "1"` and `fetchedEntitiesCount = 1`.
- **Any subsequent call** (`sequence != "0"`) - returns an **empty page** with `fetchedEntitiesCount = 0` and `sequence` echoed back.

This is enough for the sync state machine to:

1. Pull the first page,
2. Insert one mock geospatial object into the DB,
3. Receive an empty page on the next tick,
4. Transition the layer from `SYNCING` to `READY`,
5. Switch from fast-sync (500 ms) to slow-poll (10 min).

## Sequence diagram

```mermaid
sequenceDiagram
    participant SLS as sync-layer-server
    participant MOCK as mock-graphql-sync-response-service
    SLS->>MOCK: POST /graphql (sequence: "0", page-size: 1000)
    MOCK-->>SLS: data.obstacles=[1 obj], extensions.sequence="1", fetchedEntitiesCount=1
    SLS->>MOCK: POST /graphql (sequence: "1")
    MOCK-->>SLS: data.obstacles=[], extensions.sequence="1", fetchedEntitiesCount=0
    Note over SLS: status: SYNCING -> READY, polls every 10 min
```

## What it is **not**

- Not a full GraphQL server (no schema validation, no real query parser).
- Not stateful - it does not remember which sequences have been served.
- Not configurable per layer yet - every layer name returns the same fixed object shape.

These are easy to add later (multi-page pagination, deletes, fixture files per layer) if dev/staging needs more realism.

## Deployment

Standalone Node.js service - same template as the rest of our MapColonies services:

- `Dockerfile` - multi-stage production-ready image, listens on port `8080`.
- `helm/` - Helm chart for k8s/Azure deployment.
- Health endpoint: `/liveness`.

Deploy it once in Azure, take the resulting URL (e.g. `https://mock-graphql-sync-response-service-dev.azurewebsites.net/graphql`), and set it as `sync.thirdPartyBaseUrl` in the `sync-layer-server-libot` config.

## Code layout

```
src/graphql/
├── types.ts                       # Request/response interfaces
├── models/mockDataManager.ts      # Page logic (sequence -> response)
├── controllers/graphqlController.ts  # POST /graphql handler
└── routes/graphqlRouter.ts        # Express router
```

Tests: `tests/integration/graphql/graphql.spec.ts` (3 cases, all green).
