// Enforces Conventional Commits: "type(scope): summary".
import { readFileSync } from 'node:fs';

const subject = readFileSync(process.argv[2], 'utf8').split('\n')[0].trim();
const conventional =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([\w-]+\))?!?: .+/;

if (!conventional.test(subject) && !/^(Merge|Revert) /.test(subject)) {
  console.error(`Commit message must look like "feat: add something". Got: "${subject}"`);
  process.exit(1);
}
