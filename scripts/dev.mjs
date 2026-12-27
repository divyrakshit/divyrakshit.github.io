import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const procs = [
  spawn(npmBin, ['--prefix', 'backend', 'run', 'dev'], { cwd: rootDir, stdio: 'inherit', shell: process.platform === 'win32' }),
  spawn(npmBin, ['--prefix', 'frontend', 'run', 'dev'], { cwd: rootDir, stdio: 'inherit', shell: process.platform === 'win32' }),
];

function shutdown() {
  for (const proc of procs) {
    if (!proc.killed) proc.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
