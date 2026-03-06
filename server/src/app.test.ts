import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { bootstrap } from './db/bootstrap.js';
import { buildApp } from './app.js';

describe('API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    bootstrap();
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.payload)).toEqual({ status: 'ok', db: 'connected' });
  });

  it('GET /api/stores returns array', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/stores' });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.payload);
    expect(Array.isArray(data)).toBe(true);
  });

  it('POST /api/stores creates store', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/stores',
      payload: { name: 'Test Store', address: '123 Test St' },
      headers: { 'content-type': 'application/json' },
    });
    expect(res.statusCode).toBe(201);
    const data = JSON.parse(res.payload);
    expect(data.name).toBe('Test Store');
    expect(data.id).toBeDefined();
  });

  it('GET /api/products supports pagination', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/products?page=1&limit=5' });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.payload);
    expect(data.data).toBeDefined();
    expect(data.pagination).toBeDefined();
    expect(data.pagination.page).toBe(1);
    expect(data.pagination.limit).toBe(5);
  });

  it('GET /api/stores/999 returns 404', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/stores/999' });
    expect(res.statusCode).toBe(404);
    const data = JSON.parse(res.payload);
    expect(data.error).toBe('Store not found');
  });

  it('POST /api/stores with invalid data returns 422', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/stores',
      payload: { name: '' },
      headers: { 'content-type': 'application/json' },
    });
    expect(res.statusCode).toBe(422);
    const data = JSON.parse(res.payload);
    expect(data.error).toBeDefined();
    expect(data.details).toBeDefined();
  });
});
