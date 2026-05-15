import { inject, injectable } from 'tsyringe';
import type { Logger } from '@map-colonies/js-logger';
import { SERVICES } from '@common/constants';
import type { GraphQLMockResponse, MockLayerObject } from '../types';

const INITIAL_SEQUENCE = '0';
const NEXT_SEQUENCE = '1';

const sampleObject: MockLayerObject = {
  id: 'mock-obj-1',
  createdBy: 'mock-graphql-sync-response-service',
  creationTime: '2025-01-01T00:00:00.000+00:00',
  deleted: false,
  entityVersion: 1,
  geography: {
    coordinates: [
      { latitude: 32.7453754, longitude: 35.1867382 },
      { latitude: 32.7454701, longitude: 35.1854494 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'mock-range' },
  },
  identifiers: {
    essence: { displayName: 'mock-essence', value: 'MOCK_ESSENCE' },
    name: null,
    number: 'mock-number',
  },
  lastUpdateTime: '2025-01-01T00:00:00.000+00:00',
  lastUpdatedBy: null,
};

@injectable()
export class MockDataManager {
  public constructor(@inject(SERVICES.LOGGER) private readonly logger: Logger) {}

  public getPage(layerName: string, sequence: string): GraphQLMockResponse {
    if (sequence === INITIAL_SEQUENCE) {
      this.logger.info({ msg: 'serving initial mock page', layerName, sequence });
      return {
        data: { [layerName]: [{ ...sampleObject, id: `${layerName}-${sampleObject.id}` }] },
        extensions: {
          sequence: NEXT_SEQUENCE,
          fetchedEntitiesCount: 1,
          deletedEntitiesCount: 0,
          deletedEntitiesIds: [],
        },
      };
    }

    this.logger.info({ msg: 'serving empty mock page (caught up)', layerName, sequence });
    return {
      data: { [layerName]: [] },
      extensions: {
        sequence,
        fetchedEntitiesCount: 0,
        deletedEntitiesCount: 0,
        deletedEntitiesIds: [],
      },
    };
  }
}
