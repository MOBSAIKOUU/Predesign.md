/** Rebuilds browser and Apple touch icons from the dark SVG logo using the project's installed Chromium renderer. */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const publicDirectory = new URL('../public/', import.meta.url);
const source = await readFile(new URL('favicon.svg', publicDirectory), 'utf8');
const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  const iconImages = [];

  for (const size of [16, 32, 48, 180]) {
    const imageData = await page.evaluate(
      async ({ source, size }) => {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        if (size === 180) {
          context.fillStyle = '#12161c';
          context.fillRect(0, 0, size, size);
        }
        context.drawImage(image, 0, 0, size, size);
        return canvas.toDataURL('image/png').split(',')[1];
      },
      { source, size },
    );

    const png = Buffer.from(imageData, 'base64');
    if (size === 180) {
      await writeFile(new URL('apple-touch-icon.png', publicDirectory), png);
    } else {
      iconImages.push({ size, png });
      if (size !== 48) {
        await writeFile(new URL(`favicon-${size}x${size}.png`, publicDirectory), png);
      }
    }
  }

  // ICO stores a six-byte header, one directory entry per size, and the PNG images.
  const directory = Buffer.alloc(6 + 16 * iconImages.length);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(iconImages.length, 4);
  let imageOffset = directory.length;
  for (const [index, { size, png }] of iconImages.entries()) {
    const entryOffset = 6 + index * 16;
    directory[entryOffset] = size;
    directory[entryOffset + 1] = size;
    directory.writeUInt16LE(1, entryOffset + 4);
    directory.writeUInt16LE(32, entryOffset + 6);
    directory.writeUInt32LE(png.length, entryOffset + 8);
    directory.writeUInt32LE(imageOffset, entryOffset + 12);
    imageOffset += png.length;
  }
  await writeFile(
    new URL('favicon.ico', publicDirectory),
    Buffer.concat([directory, ...iconImages.map(({ png }) => png)]),
  );
} finally {
  await browser.close();
}
