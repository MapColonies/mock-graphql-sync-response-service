export interface GeoJSONGeometry {
  type: string;
  coordinates: unknown;
}

export interface MockLayerObject {
  id: string;
  geom: GeoJSONGeometry;
  properties: Record<string, unknown>;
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
