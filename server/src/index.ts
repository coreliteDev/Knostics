import { bootstrap } from './db/bootstrap.js';
import { runSeed } from './seed.js';
import { buildApp } from './app.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);

async function start() {
  bootstrap();
  await runSeed();

  const app = await buildApp();

  await app.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Tiny Inventory API running at http://localhost:${PORT}`);
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
