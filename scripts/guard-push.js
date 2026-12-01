// pre-push hook: main and develop change only through pull requests.
// Git writes one line per pushed ref: <local ref> <local sha> <remote ref> <remote sha>
import { readFileSync } from 'node:fs';

const PROTECTED = ['refs/heads/main', 'refs/heads/develop'];
const blocked = readFileSync(0, 'utf8')
  .split('\n')
  .map((line) => line.split(' ')[2])
  .filter((remoteRef) => PROTECTED.includes(remoteRef));

if (blocked.length) {
  console.error(`Direct push to ${blocked.join(', ')} is not allowed. Open a pull request.`);
  process.exit(1);
}
