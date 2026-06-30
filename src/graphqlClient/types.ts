export interface RawCoordinate {
  latitude: number;
  longitude: number;
}

export interface ConstEnum {
  displayName: string | null;
  value: string;
}

export interface RawGeography {
  coordinates: RawCoordinate[];
  graphicsObjectKind: { value: string };
  height: number | null;
  obstacleHeightsRange: { displayName: string } | null;
}

export interface MockLayerObject {
  createdBy: string | null;
  creationTime: string | null;
  deleted: boolean;
  entityVersion: number | null;
  geography: RawGeography;
  id: string;
  identifiers: {
    essence: { displayName: string | null; value: string | null } | null;
    name: string | null;
    number: string | null;
  } | null;
  lastUpdateTime: string | null;
  lastUpdatedBy: string | null;
}

export interface GraphQLRequestBody {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
}

export interface GraphQLExtensions {
  sequence: string;
  fetchedEntitiesCount: number;
  deletedEntitiesCount: number;
  deletedEntitiesIds: string[];
}

export interface GraphQLMockResponse {
  data: Record<string, MockLayerObject[]>;
  extensions: GraphQLExtensions;
}
