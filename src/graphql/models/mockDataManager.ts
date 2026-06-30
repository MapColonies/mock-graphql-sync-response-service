import { inject, injectable } from 'tsyringe';
import type { Logger } from '@map-colonies/js-logger';
import { SERVICES } from '@common/constants';
import type { GraphQLMockResponse, MockLayerObject } from '../types';

const INITIAL_SEQUENCE = '0';
const NEXT_SEQUENCE = '1';

const sampleObject: MockLayerObject = {
  id: 'mock-obj-1',
  geom: {
    type: 'Point',
    coordinates: [34.7818, 32.0853],
  },
  properties: {
    source: 'mock-graphql-sync-response-service',
    note: 'fixed sample object for prod smoke test',
  },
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
