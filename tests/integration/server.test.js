import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../../server/src/app.js';
import { loadConfig } from '../../server/src/config.js';

let dir;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'hrd-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'index.html'), '<title>Home Row Defenders</title>');
  writeFileSync(join(dir, 'assets', 'app-abc123.js'), 'export {};');
  writeFileSync(join(dir, 'build-info.json'), '{"commit":"abc123"}');
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

const appFor = (appEnv) =>
  buildApp({
    ...loadConfig({ APP_ENV: appEnv }, { buildInfoFile: join(dir, 'build-info.json') }),
    clientDir: dir,
  });

describe('configuration', () => {
  const noBuild = { buildInfoFile: 'does-not-exist.json' };

  it('defaults to a private local server', () => {
    expect(loadConfig({}, noBuild)).toMatchObject({
      appEnv: 'local',
      port: 3000,
      host: '127.0.0.1',
      commit: 'dev',
    });
  });

  it('listens publicly only when deployed', () => {
    for (const appEnv of ['qa', 'production']) {
      expect(loadConfig({ APP_ENV: appEnv, PORT: '8080' }, noBuild)).toMatchObject({
        host: '0.0.0.0',
        port: 8080,
        deployed: true,
      });
    }
  });

  it('rejects unknown environments and bad ports', () => {
    expect(() => loadConfig({ APP_ENV: 'prod' }, noBuild)).toThrow(/APP_ENV/);
    expect(() => loadConfig({ PORT: 'abc' }, noBuild)).toThrow(/PORT/);
  });
});

describe('server', () => {
  it('reports health', async () => {
    const app = await appFor('ci');
    const response = await app.inject('/healthz');
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });

  it('reports which commit and environment are running', async () => {
    const app = await appFor('qa');
    const response = await app.inject('/version');
    expect(response.json()).toEqual({ commit: 'abc123', env: 'qa' });
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('serves the game, revalidating the page and caching hashed assets', async () => {
    const app = await appFor('ci');
    const page = await app.inject('/');
    expect(page.body).toContain('Home Row Defenders');
    expect(page.headers['cache-control']).toBe('no-cache');
    const asset = await app.inject('/assets/app-abc123.js');
    expect(asset.headers['cache-control']).toContain('immutable');
  });

  it('does not serve files outside the build directory', async () => {
    const app = await appFor('ci');
    for (const url of ['/../package.json', '/%2e%2e/package.json', '/nope']) {
      expect((await app.inject(url)).statusCode).toBeGreaterThanOrEqual(400);
    }
  });

  it('sends security headers, forcing HTTPS only when deployed', async () => {
    const deployed = (await (await appFor('production')).inject('/')).headers;
    expect(deployed['content-security-policy']).toContain("script-src 'self'");
    expect(deployed['content-security-policy']).toContain('upgrade-insecure-requests');
    expect(deployed['strict-transport-security']).toBeDefined();
    expect(deployed['x-content-type-options']).toBe('nosniff');

    const local = (await (await appFor('ci')).inject('/')).headers;
    expect(local['content-security-policy']).not.toContain('upgrade-insecure-requests');
    expect(local['strict-transport-security']).toBeUndefined();
  });

  it('limits request rate but never the health check', async () => {
    const app = await appFor('ci');
    const first = await app.inject('/version');
    expect(first.headers['x-ratelimit-limit']).toBe('600');
    expect((await app.inject('/healthz')).headers['x-ratelimit-limit']).toBeUndefined();
  });
});
