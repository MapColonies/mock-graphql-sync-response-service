import type { Request, Response, RequestHandler } from 'express';
import type { Logger } from '@map-colonies/js-logger';
import httpStatus from 'http-status-codes';
import { inject, injectable } from 'tsyringe';
import { parse, type OperationDefinitionNode, type FieldNode } from 'graphql';
import { SERVICES } from '@common/constants';
import { MockDataManager } from '../models/mockDataManager';
import type { GraphQLMockResponse, GraphQLRequestBody } from '../types';

@injectable()
export class GraphqlController {
  public constructor(
    @inject(SERVICES.LOGGER) private readonly logger: Logger,
    @inject(MockDataManager) private readonly manager: MockDataManager
  ) {}

  public handleQuery: RequestHandler = (req: Request, res: Response) => {
    const body = req.body as GraphQLRequestBody | undefined;
    const query = body?.query ?? '';
    const sequence = (req.header('sequence') ?? '0').trim();
    const layerName = this.extractLayerName(query);

    this.logger.info({ msg: 'mock graphql query received', layerName, sequence });

    const payload: GraphQLMockResponse = this.manager.getPage(layerName, sequence);
    res.status(httpStatus.OK).json(payload);
  };

  private extractLayerName(query: string): string {
    const ast = parse(query);
    const operation = ast.definitions[0] as OperationDefinitionNode;
    const field = operation.selectionSet.selections[0] as FieldNode;
    return field.name.value;
  }
}
