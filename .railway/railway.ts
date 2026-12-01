// Railway infrastructure. Preview with `railway config plan --environment <name>` and apply with
// `railway config apply --environment <name>`.
import { defineRailway, empty, project, service } from 'railway/iac';

export default defineRailway((ctx) => {
  const production = ctx.isEnvironment('production');

  const web = service('web', {
    // No repository connection: GitHub Actions uploads the code with `railway up`.
    source: empty(),
    build: 'npm run build',
    start: 'npm start',
    healthcheck: '/healthz',
    healthcheckTimeout: 120,
    env: { APP_ENV: production ? 'production' : 'qa' },
    // QA sleeps when idle to save cost.
    deploy: { sleepApplication: !production },
  });

  return project('home-row-defenders', { resources: [web] });
});
