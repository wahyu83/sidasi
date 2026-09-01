// Script sekali pakai untuk generate ikon PWA (teal) dari SVG.
// Jalankan: npx tsx scripts/generate-icons.ts
import { mkdir } from "fs/promises";
import sharp from "sharp";

const SIZES = [192, 512];

const svg = (size: number, maskable = false) => {
  const pad = maskable ? size * 0.12 : 0; // safe zone untuk maskable
  const iconSize = size * (maskable ? 0.76 : 1);
  const offset = maskable ? (size - iconSize) / 2 : 0;

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#14b8a6"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bg)"/>
  <g transform="translate(${offset}, ${offset}) scale(${iconSize / 512})">
    <!-- Graduation cap -->
    <path d="M256 128 L448 208 L256 288 L64 208 Z" fill="white"/>
    <path d="M128 244 L128 336 C128 336 180 384 256 384 C332 384 384 336 384 336 L384 244 L256 304 Z" fill="white"/>
    <rect x="64" y="288" width="384" height="32" rx="16" fill="white"/>
    <!-- Tassel -->
    <circle cx="432" cy="208" r="16" fill="#fbbf24"/>
    <line x1="432" y1="224" x2="432" y2="288" stroke="#fbbf24" stroke-width="12" stroke-linecap="round"/>
  </g>
</svg>`;
};

async function main() {
  await mkdir("public/icons", { recursive: true });

  for (const size of SIZES) {
    await sharp(Buffer.from(svg(size)))
      .png()
      .toFile(`public/icons/icon-${size}.png`);
    console.log(`icon-${size}.png dibuat`);
  }

  await sharp(Buffer.from(svg(512, true))).png().toFile("public/icons/icon-512-maskable.png");
  console.log("icon-512-maskable.png dibuat");

  await sharp(Buffer.from(svg(180))).png().toFile("public/icons/apple-touch-icon.png");
  console.log("apple-touch-icon.png dibuat");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
