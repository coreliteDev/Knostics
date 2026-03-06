import Fastify from 'fastify';
import cors from '@fastify/cors';
import { errorHandler } from './middleware/errorHandler.js';
import { storesRoutes } from './routes/stores.js';
import { productsRoutes } from './routes/products.js';

export async function buildApp() {
  const fastify = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  fastify.setErrorHandler(errorHandler);

  await fastify.register(cors, { origin: true });
  await fastify.register(storesRoutes, { prefix: '/api/stores' });
  await fastify.register(productsRoutes, { prefix: '/api/products' });

  fastify.get('/health', () => ({ status: 'ok', db: 'connected' }));

  return fastify;
}
