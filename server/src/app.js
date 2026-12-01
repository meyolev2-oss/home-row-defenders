import { sep } from 'node:path';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';

const REQUESTS_PER_MINUTE = 600;

export async function buildApp(config, { logger = false } = {}) {
  // Deployed, exactly one proxy (Railway's edge) sits in front of the server.
  const app = Fastify({ logger, trustProxy: config.deployed ? 1 : false });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        // The menus set sizes and colors through style attributes.
        'style-src': ["'self'", "'unsafe-inline'"],
        // Local and CI runs are plain HTTP.
        'upgrade-insecure-requests': config.deployed ? [] : null,
      },
    },
    strictTransportSecurity: config.deployed,
  });
  await app.register(rateLimit, {
    max: REQUESTS_PER_MINUTE,
    timeWindow: '1 minute',
    allowList: (request) => request.url === '/healthz',
  });
  await app.register(fastifyStatic, {
    root: config.clientDir,
    cacheControl: false,
    setHeaders(reply, path) {
      // Vite puts a content hash in asset names, so those never change.
      const hashed = path.includes(`${sep}assets${sep}`);
      reply.header('cache-control', hashed ? 'public, max-age=31536000, immutable' : 'no-cache');
    },
  });

  app.get('/healthz', async () => ({ status: 'ok' }));
  app.get('/version', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    return { commit: config.commit, env: config.appEnv };
  });

  return app;
}
