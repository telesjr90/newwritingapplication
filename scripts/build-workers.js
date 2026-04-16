const esbuild = require('esbuild');
const path = require('path');

async function buildWorkers() {
  try {
    await esbuild.build({
      entryPoints: [
        path.join(__dirname, '../src/workers/textAnalyzer.worker.ts')
      ],
      bundle: true,
      platform: 'node',
      target: 'node14',
      outdir: path.join(__dirname, '../dist/workers'),
      format: 'cjs',
      sourcemap: true
    });
    console.log('Workers built successfully');
  } catch (error) {
    console.error('Error building workers:', error);
    process.exit(1);
  }
}

buildWorkers(); 