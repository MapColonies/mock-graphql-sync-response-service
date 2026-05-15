import { jsLogger } from '@map-colonies/js-logger';
import { describe, beforeEach, beforeAll, it, expect } from 'vitest';
import { trace } from '@opentelemetry/api';
import httpStatusCodes from 'http-status-codes';
import supertest from 'supertest';
import type { Application } from 'express';
import { getApp } from '@src/app';
import { SERVICES } from '@common/constants';
import { initConfig } from '@src/common/config';

const OBSTACLE_QUERY = `query {
  obstacles {
    createdBy
    creationTime
    deleted
    entityVersion
    geography {
      coordinates { latitude longitude }
      graphicsObjectKind { value }
      height
      obstacleHeightsRange { displayName }
    }
    id
    identifiers {
      essence { displayName value }
      name
      number
    }
    lastUpdateTime
    lastUpdatedBy
  }
}`;

const ROADS_QUERY = OBSTACLE_QUERY.replace('obstacles', 'roads');

describe('graphql mock endpoint', function () {
  let app: Application;

  beforeAll(async function () {
    await initConfig(true);
  });

  beforeEach(async function () {
    [app] = await getApp({
      override: [
        { token: SERVICES.LOGGER, provider: { useValue: await jsLogger({ enabled: false }) } },
        { token: SERVICES.TRACER, provider: { useValue: trace.getTracer('testTracer') } },
      ],
      useChild: true,
    });
  });

  describe('Happy Path', function () {
    it('returns one mock object on the first call (sequence="0") with extensions.sequence advanced to "1"', async function () {
      const response = await supertest(app).post('/graphql').set('sequence', '0').send({ query: OBSTACLE_QUERY });

      expect(response.status).toBe(httpStatusCodes.OK);
      expect(response.body).toMatchObject({
        data: { obstacles: expect.any(Array) },
        extensions: {
          sequence: '1',
          fetchedEntitiesCount: 1,
          deletedEntitiesCount: 0,
          deletedEntitiesIds: [],
        },
      });
      expect(response.body.data.obstacles).toHaveLength(1);
      expect(response.body.data.obstacles[0]).toMatchObject({
        id: expect.any(String),
        deleted: false,
        geography: {
          coordinates: expect.arrayContaining([{ latitude: expect.any(Number), longitude: expect.any(Number) }]),
          graphicsObjectKind: { value: expect.any(String) },
        },
        identifiers: expect.any(Object),
      });
    });

    it('returns an empty page when sequence is not "0" so the sync transitions to READY', async function () {
      const response = await supertest(app).post('/graphql').set('sequence', '1').send({ query: OBSTACLE_QUERY });

      expect(response.status).toBe(httpStatusCodes.OK);
      expect(response.body).toMatchObject({
        data: { obstacles: [] },
        extensions: {
          sequence: '1',
          fetchedEntitiesCount: 0,
          deletedEntitiesCount: 0,
          deletedEntitiesIds: [],
        },
      });
    });

    it('echoes the requested layer name as the data root key', async function () {
      const response = await supertest(app).post('/graphql').set('sequence', '0').send({ query: ROADS_QUERY });

      expect(response.status).toBe(httpStatusCodes.OK);
      expect(response.body.data).toHaveProperty('roads');
      expect(response.body.data.roads).toHaveLength(1);
    });

    it('defaults to sequence "0" when the header is missing (initial page returned)', async function () {
      const response = await supertest(app).post('/graphql').send({ query: OBSTACLE_QUERY });

      expect(response.status).toBe(httpStatusCodes.OK);
      expect(response.body.extensions.fetchedEntitiesCount).toBe(1);
      expect(response.body.extensions.sequence).toBe('1');
    });
  });
});
