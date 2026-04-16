import { build } from 'esbuild';
import * as path from 'path';

async function buildElectron() {
  try {
    await build({
      entryPoints: [
        path.resolve(__dirname, '../electron/main.ts'),
        path.resolve(__dirname, '../electron/ipc.ts'),
        path.resolve(__dirname, '../electron/fileSystem.ts'),
        path.resolve(__dirname, '../electron/nlpWorker.ts'),
      ],
      bundle: true,
      platform: 'node',
      target: 'node16',
      external: ['electron'],
      outdir: path.resolve(__dirname, '../build/electron'),
      format: 'cjs',
      sourcemap: true,
    });

    console.log('Electron build completed successfully');
  } catch (error) {
    console.error('Electron build failed:', error);
    process.exit(1);
  }
}

buildElectron();
