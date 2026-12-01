// Blocks a commit whose added lines look like a credential.
import { execFileSync } from 'node:child_process';

const PATTERNS = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['Google OAuth client secret', /\bGOCSPX-[A-Za-z0-9_-]{20,}/],
  ['Google API key', /\bAIza[A-Za-z0-9_-]{35}\b/],
  [
    'database URL with password',
    /\bpostgres(?:ql)?:\/\/[^\s:/@]+:[^\s@${}<>]{6,}@(?!localhost|127\.0\.0\.1)/,
  ],
];

const diff = execFileSync('git', ['diff', '--cached', '--unified=0', '--no-color'], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});

let file = '';
const findings = [];
for (const line of diff.split('\n')) {
  if (line.startsWith('+++ ')) {
    file = line.slice(6);
  } else if (line.startsWith('+')) {
    for (const [label, pattern] of PATTERNS) {
      if (pattern.test(line)) findings.push(`${file}: possible ${label}`);
    }
  }
}

if (findings.length) {
  console.error(`Commit blocked, secrets must not enter git:\n  ${findings.join('\n  ')}`);
  process.exit(1);
}
