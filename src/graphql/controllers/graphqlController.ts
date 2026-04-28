import type { Request, Response, RequestHandler } from 'express';
import type { Logger } from '@map-colonies/js-logger';
import httpStatus from 'http-status-codes';
import { inject, injectable } from 'tsyringe';
import { Counter, type Registry } from 'prom-client';
import { SERVICES } from '@common/constants';
import { MockDataManager } from '../models/mockDataManager';
import type { GraphQLMockResponse, GraphQLRequestBody } from '../types';

const ROOT_FIELD_REGEX = /query\s*\w*\s*(?:\([^)]*\))?\s*\{\s*([A-Za-z_][A-Za-z0-9_]*)/;
const DEFAULT_LAYER_NAME = 'unknown';

@injectable()
export class GraphqlController {
  private readonly graphqlRequestsCounter: Counter;

  public constructor(
    @inject(SERVICES.LOGGER) private readonly logger: Logger,
    @inject(MockDataManager) private readonly manager: MockDataManager,
    @inject(SERVICES.METRICS) private readonly metricsRegistry: Registry
  ) {
    this.graphqlRequestsCounter = new Counter({
      name: 'mock_graphql_requests_total',
      help: 'number of mock graphql requests served',
      labelNames: ['layer'],
      registers: [this.metricsRegistry],
    });
  }

  public handleQuery: RequestHandler = (req: Request, res: Response) => {
    const body = req.body as GraphQLRequestBody | undefined;
    const query = body?.query ?? '';
    const layerName = this.extractLayerName(query);
    const sequence = (req.header('sequence') ?? '0').trim();

    this.logger.info({ msg: 'mock graphql query received', layerName, sequence });
    this.graphqlRequestsCounter.inc({ layer: layerName });

    const payload: GraphQLMockResponse = this.manager.getPage(layerName, sequence);
    res.status(httpStatus.OK).json(payload);
  };

  private extractLayerName(query: string): string {
    const match = ROOT_FIELD_REGEX.exec(query);
    return match?.[1] ?? DEFAULT_LAYER_NAME;
  }
}
