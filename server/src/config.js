// All environment-dependent settings, read and validated in one place.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const APP_ENVS = ['local', 'ci', 'qa', 'production'];

const BUILD_INFO = fileURLToPath(new URL('../build-info.json', import.meta.url));

/** The deployment pipeline writes build-info.json next to the code it uploads. */
function deployedCommit(file) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).commit : undefined;
}

export function loadConfig(env = process.env, { buildInfoFile = BUILD_INFO } = {}) {
  const appEnv = env.APP_ENV || 'local';
  if (!APP_ENVS.includes(appEnv)) {
    throw new Error(`APP_ENV must be one of ${APP_ENVS.join(', ')}, got "${appEnv}"`);
  }
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a port number, got "${env.PORT}"`);
  }
  const deployed = appEnv === 'qa' || appEnv === 'production';
  return {
    appEnv,
    deployed,
    port,
    // Deployed containers must accept outside connections; local runs stay private.
    host: deployed ? '0.0.0.0' : '127.0.0.1',
    commit: deployedCommit(buildInfoFile) || 'dev',
    clientDir: fileURLToPath(new URL('../../dist', import.meta.url)),
  };
}
