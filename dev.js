import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Start the chat server
const chatServer = spawn('node', [
  '--loader',
  'ts-node/esm',
  join(__dirname, 'src', 'server', 'chatServer.ts')
], {
  stdio: 'inherit',
  env: {
    ...process.env,
    CHAT_SERVER_PORT: '8080'
  }
});

// Start the frontend development server
const frontendServer = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: true
});

// Handle process termination
const cleanup = () => {
  chatServer.kill();
  frontendServer.kill();
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Handle child process errors
chatServer.on('error', (error) => {
  console.error('Chat server error:', error);
  cleanup();
});

frontendServer.on('error', (error) => {
  console.error('Frontend server error:', error);
  cleanup();
});

// Handle child process exit
chatServer.on('exit', (code) => {
  console.log(`Chat server exited with code ${code}`);
  cleanup();
});

frontendServer.on('exit', (code) => {
  console.log(`Frontend server exited with code ${code}`);
  cleanup();
}); 