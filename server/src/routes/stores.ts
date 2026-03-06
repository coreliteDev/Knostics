import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { z } from 'zod';
import * as storeService from '../services/storeService.js';
import * as summaryService from '../services/summaryService.js';

const storeSchema = z.object({
  name: z.string().min(1).max(200),
  address: z.string().max(500).optional().nullable(),
});

const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

export async function storesRoutes(fastify: FastifyInstance, _opts: FastifyPluginOptions) {
  fastify.get('/', async () => {
    return storeService.findAll();
  });

  fastify.post('/', async (req, reply) => {
    const parsed = storeSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const store = await storeService.create(parsed.data);
    return reply.status(201).send(store);
  });

  fastify.put<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      return reply.status(422).send({ error: 'Invalid store ID', details: idParsed.error.flatten() });
    }
    const parsed = storeSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const store = await storeService.update(idParsed.data.id, parsed.data);
    if (!store) return reply.status(404).send({ error: 'Store not found' });
    return store;
  });

  fastify.delete<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid store ID', details: parsed.error.flatten() });
    }
    const deleted = await storeService.remove(parsed.data.id);
    if (!deleted) return reply.status(404).send({ error: 'Store not found' });
    return reply.status(204).send();
  });

  fastify.get<{ Params: { id: string } }>('/:id/summary', async (req, reply) => {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid store ID', details: parsed.error.flatten() });
    }
    const summary = await summaryService.getStoreSummary(parsed.data.id);
    if (!summary) return reply.status(404).send({ error: 'Store not found' });
    return summary;
  });

  fastify.get<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid store ID', details: parsed.error.flatten() });
    }
    const store = await storeService.findById(parsed.data.id);
    if (!store) return reply.status(404).send({ error: 'Store not found' });
    return store;
  });
}
