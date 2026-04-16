#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { globSync } from 'glob';

interface BundleStats {
  file: string;
  size: number;
  gzipSize: number;
  brotliSize: number;
}

const DIST_DIR = join(__dirname, '../dist');
const SIZE_LIMITS = {
  js: 200 * 1024, // 200KB
  css: 50 * 1024, // 50KB
  total: 500 * 1024 // 500KB
};

function formatSize(size: number): string {
  return `${(size / 1024).toFixed(2)} KB`;
}

function analyzeFile(file: string): BundleStats {
  const content = readFileSync(file);
  const gzipped = gzipSync(content);
  const brotli = brotliCompressSync(content);

  return {
    file: file.replace(DIST_DIR, ''),
    size: content.length,
    gzipSize: gzipped.length,
    brotliSize: brotli.length
  };
}

function analyzeBundles(): void {
  const jsFiles = globSync(join(DIST_DIR, 'assets/js/*.js'));
  const cssFiles = globSync(join(DIST_DIR, 'assets/css/*.css'));

  const stats = [...jsFiles, ...cssFiles].map(analyzeFile);
  const totalSize = stats.reduce((acc, stat) => acc + stat.size, 0);
  const totalGzip = stats.reduce((acc, stat) => acc + stat.gzipSize, 0);
  const totalBrotli = stats.reduce((acc, stat) => acc + stat.brotliSize, 0);

  console.log('\nBundle Size Analysis:\n');

  stats.forEach(stat => {
    console.log(`${stat.file}:`);
    console.log(`  Raw Size: ${formatSize(stat.size)}`);
    console.log(`  Gzip: ${formatSize(stat.gzipSize)}`);
    console.log(`  Brotli: ${formatSize(stat.brotliSize)}\n`);

    // Check size limits
    const isJs = stat.file.endsWith('.js');
    const limit = isJs ? SIZE_LIMITS.js : SIZE_LIMITS.css;
    
    if (stat.size > limit) {
      console.warn(`⚠️  ${stat.file} exceeds size limit!`);
      console.warn(`   ${formatSize(stat.size)} > ${formatSize(limit)}\n`);
    }
  });

  console.log('Total Sizes:');
  console.log(`  Raw: ${formatSize(totalSize)}`);
  console.log(`  Gzip: ${formatSize(totalGzip)}`);
  console.log(`  Brotli: ${formatSize(totalBrotli)}\n`);

  if (totalSize > SIZE_LIMITS.total) {
    console.warn(`⚠️  Total bundle size exceeds limit!`);
    console.warn(`   ${formatSize(totalSize)} > ${formatSize(SIZE_LIMITS.total)}\n`);
    process.exit(1);
  }
}

analyzeBundles(); 