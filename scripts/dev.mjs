// Development mode with hot reload.
// - Changes in src/ appear at once.
// - Changes in electron/ restart the app.
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const electron = createRequire(import.meta.url)('electron'); // path to electron.exe
const server = await createServer();
await server.listen();
server.printUrls();

const env = { ...process.env, DEV_URL: server.resolvedUrls.local[0] };
delete env.ELECTRON_RUN_AS_NODE;

let app;
let restarting = false;

function start() {
  restarting = false;
  app = spawn(electron, ['.', ...process.argv.slice(2)], { stdio: 'inherit', env });
  app.on('exit', async () => {
    if (restarting) return start();
    // You chose Quit, so stop the development server too.
    await server.close();
    process.exit();
  });
}

let timer;
watch('electron', { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log('electron/ changed, restarting the app...');
    restarting = true;
    app.kill();
  }, 300);
});

process.on('SIGINT', () => {
  restarting = false;
  app.kill();
});

start();
