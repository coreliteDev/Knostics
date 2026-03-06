import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { z } from 'zod';
import * as productService from '../services/productService.js';

const productSchema = z.object({
  storeId: z.number().int().positive(),
  name: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  price: z.number().min(0),
  quantity: z.number().int().min(0).default(0),
});

const productUpdateSchema = productSchema.partial();

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  storeId: z.coerce.number().int().positive().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.coerce.boolean().optional(),
});

const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

const CATEGORIES = ['Produce', 'Dairy', 'Bakery'] as const;

function validateCategory(category: string): category is (typeof CATEGORIES)[number] {
  return CATEGORIES.includes(category as (typeof CATEGORIES)[number]);
}

export async function productsRoutes(fastify: FastifyInstance, _opts: FastifyPluginOptions) {
  fastify.get('/', async (req, reply) => {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid query params', details: parsed.error.flatten() });
    }
    const { page, limit, storeId, category, minPrice, maxPrice, inStock } = parsed.data;
    if (category && !validateCategory(category)) {
      return reply.status(422).send({ error: 'Invalid category', details: { category: 'Must be one of: Produce, Dairy, Bakery' } });
    }
    return productService.findMany(
      { storeId, category, minPrice: minPrice, maxPrice: maxPrice, inStock },
      page,
      limit
    );
  });

  fastify.get<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid product ID', details: parsed.error.flatten() });
    }
    const product = await productService.findById(parsed.data.id);
    if (!product) return reply.status(404).send({ error: 'Product not found' });
    return product;
  });

  fastify.post('/', async (req, reply) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    if (!validateCategory(parsed.data.category)) {
      return reply.status(422).send({ error: 'Invalid category', details: { category: 'Must be one of: Produce, Dairy, Bakery' } });
    }
    const product = await productService.create(parsed.data);
    return reply.status(201).send(product);
  });

  fastify.put<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const idParsed = idParamSchema.safeParse(req.params);
    if (!idParsed.success) {
      return reply.status(422).send({ error: 'Invalid product ID', details: idParsed.error.flatten() });
    }
    const parsed = productUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    if (parsed.data.category && !validateCategory(parsed.data.category)) {
      return reply.status(422).send({ error: 'Invalid category', details: { category: 'Must be one of: Produce, Dairy, Bakery' } });
    }
    const product = await productService.update(idParsed.data.id, parsed.data);
    if (!product) return reply.status(404).send({ error: 'Product not found' });
    return product;
  });

  fastify.delete<{ Params: { id: number } }>('/:id', async (req, reply) => {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return reply.status(422).send({ error: 'Invalid product ID', details: parsed.error.flatten() });
    }
    const deleted = await productService.remove(parsed.data.id);
    if (!deleted) return reply.status(404).send({ error: 'Product not found' });
    return reply.status(204).send();
  });
}
