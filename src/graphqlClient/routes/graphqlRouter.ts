import { Router } from 'express';
import type { FactoryFunction } from 'tsyringe';
import { GraphqlController } from '../controllers/graphqlController';

const graphqlRouterFactory: FactoryFunction<Router> = (dependencyContainer) => {
  const router = Router();
  const controller = dependencyContainer.resolve(GraphqlController);

  router.post('/', controller.handleQuery);

  return router;
};

export const GRAPHQL_ROUTER_SYMBOL = Symbol('graphqlRouterFactory');

export { graphqlRouterFactory };
