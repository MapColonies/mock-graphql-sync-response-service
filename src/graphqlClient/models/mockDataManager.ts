import { inject, injectable } from 'tsyringe';
import type { Logger } from '@map-colonies/js-logger';
import { faker } from '@faker-js/faker';
import { SERVICES } from '@common/constants';
import type { GraphQLMockResponse, MockLayerObject, RawGeography } from '../types';

const INITIAL_SEQUENCE = '0';
const NEXT_SEQUENCE = '1';

const geographyObjects: RawGeography[] = [
  {
    coordinates: [
      { latitude: 32.0042714, longitude: 35.2090203 },
      { latitude: 32.0042714, longitude: 35.2090912 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'עד 9 25' },
  },
  {
    coordinates: [
      { latitude: 32.0045533, longitude: 35.2082705 },
      { latitude: 32.0044761, longitude: 35.2083818 },
      { latitude: 32.0042387, longitude: 35.2084555 },
      { latitude: 32.0041677, longitude: 35.2088074 },
      { latitude: 32.0042714, longitude: 35.2090203 },
      { latitude: 32.0044051, longitude: 35.2089057 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'עד 9 25' },
  },
  {
    coordinates: [
      { latitude: 32.0052574, longitude: 35.2086854 },
      { latitude: 32.0052306, longitude: 35.2089799 },
      { latitude: 32.0050593, longitude: 35.2090843 },
      { latitude: 32.0049094, longitude: 35.2095528 },
      { latitude: 32.0050727, longitude: 35.2099088 },
      { latitude: 32.0051423, longitude: 35.2099383 },
      { latitude: 32.0052734, longitude: 35.2098901 },
      { latitude: 32.0052734, longitude: 35.2098125 },
      { latitude: 32.0054421, longitude: 35.2095046 },
      { latitude: 32.0055947, longitude: 35.2090683 },
      { latitude: 32.0057285, longitude: 35.2087684 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'עד 9 25' },
  },
  {
    coordinates: [
      { latitude: 32.0052734, longitude: 35.2098901 },
      { latitude: 32.005133, longitude: 35.2108418 },
      { latitude: 32.0050521, longitude: 35.2110812 },
      { latitude: 32.0050487, longitude: 35.2111767 },
      { latitude: 32.0052607, longitude: 35.2117337 },
      { latitude: 32.0052797, longitude: 35.2118313 },
      { latitude: 32.005259, longitude: 35.212 },
      { latitude: 32.0051469, longitude: 35.2126708 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'עד 9 25' },
  },
  {
    coordinates: [
      { latitude: 31.9927336, longitude: 35.1988201 },
      { latitude: 31.9928605, longitude: 35.1991031 },
      { latitude: 31.9930672, longitude: 35.1993197 },
      { latitude: 31.9933875, longitude: 35.1996815 },
      { latitude: 31.9935462, longitude: 35.2000493 },
      { latitude: 31.993964, longitude: 35.2002839 },
      { latitude: 31.9941196, longitude: 35.2002899 },
      { latitude: 31.9943316, longitude: 35.2003483 },
      { latitude: 31.9944678, longitude: 35.2003152 },
      { latitude: 31.9948313, longitude: 35.2003373 },
      { latitude: 31.9948987, longitude: 35.2003491 },
      { latitude: 31.9949599, longitude: 35.2003948 },
      { latitude: 31.9949937, longitude: 35.2004507 },
      { latitude: 31.9950124, longitude: 35.2005111 },
      { latitude: 31.9950136, longitude: 35.2005745 },
      { latitude: 31.9949912, longitude: 35.2006776 },
      { latitude: 31.9948625, longitude: 35.2010811 },
      { latitude: 31.9948285, longitude: 35.2012428 },
      { latitude: 31.9949133, longitude: 35.2016841 },
      { latitude: 31.9949526, longitude: 35.2020182 },
      { latitude: 31.9949505, longitude: 35.2024912 },
      { latitude: 31.9949464, longitude: 35.2030106 },
      { latitude: 31.994996, longitude: 35.2034422 },
      { latitude: 31.9950746, longitude: 35.2038494 },
      { latitude: 31.9951346, longitude: 35.2040347 },
      { latitude: 31.9952359, longitude: 35.2041371 },
      { latitude: 31.9953269, longitude: 35.2042054 },
      { latitude: 31.9955006, longitude: 35.2042834 },
      { latitude: 31.995635, longitude: 35.2042907 },
      { latitude: 31.9958315, longitude: 35.2042688 },
      { latitude: 31.9960548, longitude: 35.2042103 },
      { latitude: 31.9962947, longitude: 35.2041274 },
      { latitude: 31.9964622, longitude: 35.2040591 },
      { latitude: 31.9965987, longitude: 35.204025 },
      { latitude: 31.9967248, longitude: 35.2040347 },
      { latitude: 31.9968344, longitude: 35.2041005 },
      { latitude: 31.9969833, longitude: 35.2042566 },
      { latitude: 31.9972315, longitude: 35.2045346 },
      { latitude: 31.9974713, longitude: 35.2047223 },
      { latitude: 31.9976492, longitude: 35.2048101 },
      { latitude: 31.9978353, longitude: 35.2048516 },
      { latitude: 31.9980607, longitude: 35.2048491 },
      { latitude: 31.9983688, longitude: 35.2047882 },
      { latitude: 31.9986107, longitude: 35.2047467 },
      { latitude: 31.998861, longitude: 35.2047516 },
      { latitude: 31.9990636, longitude: 35.2047906 },
      { latitude: 31.9993595, longitude: 35.2049065 },
      { latitude: 31.9998578, longitude: 35.205216 },
      { latitude: 32.0001825, longitude: 35.2053066 },
      { latitude: 32.0004996, longitude: 35.205586 },
      { latitude: 32.0007487, longitude: 35.2055558 },
      { latitude: 32.0009526, longitude: 35.2054274 },
      { latitude: 32.0012004, longitude: 35.2050813 },
    ],
    graphicsObjectKind: { value: 'LINE' },
    height: null,
    obstacleHeightsRange: { displayName: 'עד 9 25' },
  },
];

const pointObject: MockLayerObject = {
  id: '25412345678911',
  createdBy: faker.person.fullName(),
  creationTime: faker.date.past().toISOString(),
  deleted: false,
  entityVersion: 1,
  geography: {
    coordinates: [{ latitude: 32.0042717, longitude: 35.2090882 }],
    graphicsObjectKind: { value: 'POINT' },
    height: 10,
    obstacleHeightsRange: null,
  },
  identifiers: {
    essence: {
      displayName: 'מכשול טיסה',
      value: 'FLIGHT_OBSTACLE',
    },
    name: null,
    number: '5237538',
  },
  lastUpdateTime: faker.date.past().toISOString(),
  lastUpdatedBy: faker.person.fullName(),
};

@injectable()
export class MockDataManager {
  public constructor(@inject(SERVICES.LOGGER) private readonly logger: Logger) {}

  public getPage(layerName: string, sequence: string): GraphQLMockResponse {
    if (sequence === INITIAL_SEQUENCE) {
      this.logger.info({ msg: 'serving initial mock page', layerName, sequence });
      const entities = this.getEntities();
      return {
        data: { [layerName]: entities },
        extensions: {
          sequence: NEXT_SEQUENCE,
          fetchedEntitiesCount: entities.length,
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

  private getEntities(): MockLayerObject[] {
    const result: MockLayerObject[] = Array.from({ length: geographyObjects.length }, (_, index) => {
      this.logger.info({ msg: 'generating mock entity', entityId: `mock-obj-${index + 1}` });
      const sampleObject: MockLayerObject = {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        id: `${25412345678921 + index + 1}`,
        createdBy: faker.person.fullName(),
        creationTime: faker.date.past().toISOString(),
        deleted: false,
        entityVersion: 1,
        geography: geographyObjects[index % geographyObjects.length]!,
        identifiers: {
          essence: {
            displayName: 'קו מתח גבוה - שטח פנים',
            value: 'INTERIOR_HIGH_VOLTAGE_LINE',
          },
          name: null,
          number: '5237538',
        },
        lastUpdateTime: faker.date.past().toISOString(),
        lastUpdatedBy: null,
      };
      return sampleObject;
    });
    if (result[0]?.identifiers?.essence != null) {
      result[0].identifiers.essence.displayName = 'קו מתח נמוך - שטח פנים';
      result[0].identifiers.essence.value = 'INTERIOR_LOW_VOLTAGE_LINE';
    }
    result.push(pointObject);

    return result;
  }
}
