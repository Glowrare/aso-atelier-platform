import { spawn } from 'node:child_process';
import path from 'node:path';
import { root } from './local-services.mjs';

const action = process.argv[2];
if (process.argv.length !== 3 || !['start', 'stop'].includes(action)) {
  console.error('Use pnpm minio or pnpm minio:stop');
  process.exitCode = 1;
} else {
  // Match dev:all: never use an inherited remote Docker host or context.
  const env = { ...process.env };
  for (const key of ['DOCKER_HOST', 'DOCKER_CONTEXT', 'DOCKER_CONFIG']) delete env[key];
  const child = spawn('docker', [
    '--config', path.join(root, '.local/docker-cli'),
    'compose', '-p', 'aso-atelier-monorepo',
    ...(action === 'start' ? ['up', '-d'] : ['stop']),
  ], { cwd: root, env, stdio: 'inherit', windowsHide: true });
  child.on('error', () => { console.error('Could not start Docker; ensure Docker Desktop is installed and running'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
}
