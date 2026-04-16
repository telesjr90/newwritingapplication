import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';

const sizes = {
  win: [16, 24, 32, 48, 64, 128, 256],
  mac: [16, 32, 64, 128, 256, 512, 1024],
  linux: [16, 32, 48, 64, 128, 256, 512],
};

async function generateIcons() {
  const sourceIcon = path.resolve(__dirname, '../assets/icon.png');
  const buildDir = path.resolve(__dirname, '../build');

  try {
    // Ensure build directory exists
    await fs.mkdir(buildDir, { recursive: true });

    // Generate Windows ICO
    const winIcons = await Promise.all(
      sizes.win.map(size => sharp(sourceIcon).resize(size, size).toBuffer())
    );
    await sharp(winIcons[0]).toFile(path.join(buildDir, 'icon.ico'));

    // Generate macOS ICNS
    const macIcons = await Promise.all(
      sizes.mac.map(size => sharp(sourceIcon).resize(size, size).toBuffer())
    );
    await sharp(macIcons[0]).toFile(path.join(buildDir, 'icon.icns'));

    // Generate Linux PNG
    await sharp(sourceIcon)
      .resize(512, 512)
      .toFile(path.join(buildDir, 'icon.png'));

    console.log('Icons generated successfully');
  } catch (error) {
    console.error('Failed to generate icons:', error);
    process.exit(1);
  }
}

generateIcons();
