import { spawn } from 'node:child_process';
import { runDevStack } from './dev-stack.mjs';

const [action, ...extra] = process.argv.slice(2);
if (!extra.length && ['all', 'stop'].includes(action)) {
  await runDevStack(action === 'all' ? 'start' : 'stop');
} else if (!action && process.env.npm_execpath) {
  // Preserve the original app-only pnpm dev command.
  const child = spawn(process.execPath, [process.env.npm_execpath, '--parallel', '--filter', '@aso-atelier/storefront', '--filter', '@aso-atelier/admin', 'run', 'dev'], { stdio: 'inherit', windowsHide: true });
  child.on('error', () => { console.error('Could not start the development apps'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
} else {
  console.error('Use pnpm dev (apps only), pnpm dev all, or pnpm dev stop');
  process.exitCode = 1;
}
