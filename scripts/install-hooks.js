// Installs the git hooks on developer machines. Build servers have no git checkout.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (existsSync('.git') && !process.env.CI) {
  execSync('lefthook install', { stdio: 'inherit' });
}
