import { spawn } from 'node:child_process';
import { prepareLocalEnvironment } from './firebase-test-environment.mjs';
import { root } from './local-services.mjs';

const commands = {
  validate: ['validate'], seed: ['seed'],
  'start:storefront': ['--filter', '@aso-atelier/storefront', 'start'],
  'start:admin': ['--filter', '@aso-atelier/admin', 'start'],
  'test:security': ['test:security'], 'test:integration': ['test:integration'],
};

try {
  const args = commands[process.argv[2]];
  if (!args || process.argv.length !== 3 || !process.env.npm_execpath) {
    throw new Error('Use pnpm local:check with validate, seed, start:storefront, start:admin, test:security or test:integration');
  }
  await prepareLocalEnvironment();
  const child = spawn(process.execPath, [process.env.npm_execpath, ...args], { cwd: root, env: process.env, stdio: 'inherit' });
  child.on('error', () => { console.error('Local verification process could not start'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
} catch (error) { console.error(error.message); process.exitCode = 1; }
