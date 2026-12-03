import path from 'node:path';
import { createFxServer } from './app';

const port = Number(process.env.FX_API_PORT ?? 3847);
const host = process.env.FX_API_HOST ?? '127.0.0.1';
const cachePath = process.env.FX_CACHE_PATH ?? path.join(process.cwd(), '.fx-cache.json');

const fxServer = createFxServer({ cachePath });

fxServer
  .listen(port, host)
  .then(({ url }) => {
    console.log(`[fx-server] listening on ${url}`);
  })
  .catch((err) => {
    console.error('[fx-server] failed to start:', err);
    process.exit(1);
  });

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, () => {
    fxServer.close().finally(() => process.exit(0));
  });
}
