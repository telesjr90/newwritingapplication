const { spawn } = require('child_process');
const { join } = require('path');
const { logger } = require('../src/logging/config');

function startProcess(command: string, args: string[], name: string) {
  const process = spawn(command, args, {
    stdio: 'pipe',
    shell: true
  });

  process.stdout.on('data', (data: Buffer) => {
    logger.info(`[${name}] ${data.toString().trim()}`);
  });

  process.stderr.on('data', (data: Buffer) => {
    logger.error(`[${name}] ${data.toString().trim()}`);
  });

  process.on('close', (code: number | null) => {
    if (code !== 0) {
      logger.error(`[${name}] Process exited with code ${code}`);
    }
  });

  return process;
}

async function main() {
  try {
    // Start the WebSocket server
    const wsServer = startProcess(
      'ts-node',
      [join(__dirname, '../src/server/websocket.ts')],
      'WebSocket'
    );

    // Start the frontend development server
    const frontend = startProcess(
      'npm',
      ['run', 'dev'],
      'Frontend'
    );

    // Handle process termination
    const cleanup = () => {
      wsServer.kill();
      frontend.kill();
      process.exit(0);
    };

    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);

    logger.info('Development servers started');
    logger.info('Frontend: http://localhost:3001');
    logger.info('WebSocket: ws://localhost:8081');
  } catch (error) {
    logger.error('Failed to start servers:', error);
    process.exit(1);
  }
}

main(); 