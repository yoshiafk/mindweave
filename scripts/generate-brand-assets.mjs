import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const iconsDir = path.join(root, "public", "icons");
fs.mkdirSync(iconsDir, { recursive: true });

const iconSvgPath = path.join(root, "src", "app", "icon.svg");
const iconSvg = fs.readFileSync(iconSvgPath);

// Standard square icons from src/app/icon.svg
await sharp(iconSvg).resize(192, 192).png().toFile(path.join(iconsDir, "icon-192.png"));
await sharp(iconSvg).resize(512, 512).png().toFile(path.join(iconsDir, "icon-512.png"));

// Solid-background apple-touch-icon (180x180, no transparency for iOS Home Screen)
const appleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
  <rect width="180" height="180" fill="#F8F6F1" />
  <g transform="translate(26, 26) scale(3.2)">
    <defs>
      <mask id="mw-apple-weave">
        <rect x="0" y="0" width="40" height="40" fill="white" />
        <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22" stroke="black" stroke-width="5.4" stroke-linecap="round" />
        <path d="M27.8 21.8 C30.4 23.1 32.4 22.1 34.5 20" stroke="black" stroke-width="5.4" stroke-linecap="round" />
      </mask>
    </defs>
    <path d="M8.5 30.5 V15 C8.5 11.2 13.2 9.8 16 12.6 L20 16.8 L24 12.6 C26.8 9.8 31.5 11.2 31.5 15 V30.5" mask="url(#mw-apple-weave)" stroke="#4A5B7C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22 C25.2 18.6 29.5 24.8 34.5 20" stroke="#9E8CB5" stroke-width="2.8" stroke-linecap="round" fill="none" />
  </g>
</svg>`;
await sharp(Buffer.from(appleSvg)).png().toFile(path.join(iconsDir, "apple-touch-icon.png"));

// Maskable Android icon (512x512, mark safely inside central 80% circle)
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#F8F6F1" />
  <g transform="translate(96, 96) scale(8)">
    <defs>
      <mask id="mw-maskable-weave">
        <rect x="0" y="0" width="40" height="40" fill="white" />
        <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22" stroke="black" stroke-width="5.4" stroke-linecap="round" />
        <path d="M27.8 21.8 C30.4 23.1 32.4 22.1 34.5 20" stroke="black" stroke-width="5.4" stroke-linecap="round" />
      </mask>
    </defs>
    <path d="M8.5 30.5 V15 C8.5 11.2 13.2 9.8 16 12.6 L20 16.8 L24 12.6 C26.8 9.8 31.5 11.2 31.5 15 V30.5" mask="url(#mw-maskable-weave)" stroke="#4A5B7C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22 C25.2 18.6 29.5 24.8 34.5 20" stroke="#9E8CB5" stroke-width="2.8" stroke-linecap="round" fill="none" />
  </g>
</svg>`;
await sharp(Buffer.from(maskableSvg)).png().toFile(path.join(iconsDir, "icon-maskable-512.png"));

// OpenGraph / WhatsApp / Social share image (1200x630 PNG)
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FBF9F4" />
      <stop offset="100%" stop-color="#EFECE4" />
    </linearGradient>
    <mask id="mw-og-weave">
      <rect x="0" y="0" width="40" height="40" fill="white" />
      <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22" stroke="black" stroke-width="5.4" stroke-linecap="round" />
      <path d="M27.8 21.8 C30.4 23.1 32.4 22.1 34.5 20" stroke="black" stroke-width="5.4" stroke-linecap="round" />
    </mask>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)" />
  <rect x="36" y="36" width="1128" height="558" rx="32" fill="#FFFFFF" fill-opacity="0.55" stroke="#DEDBD2" stroke-width="2" />

  <!-- Decorative ambient blobs -->
  <circle cx="1010" cy="140" r="140" fill="#B8A9C9" fill-opacity="0.18" />
  <circle cx="180" cy="520" r="160" fill="#4A5B7C" fill-opacity="0.08" />

  <!-- Centered logo emblem card -->
  <rect x="110" y="165" width="210" height="210" rx="46" fill="#F8F6F1" stroke="#4A5B7C" stroke-opacity="0.22" stroke-width="3" />
  <g transform="translate(135, 190) scale(4)">
    <path d="M8.5 30.5 V15 C8.5 11.2 13.2 9.8 16 12.6 L20 16.8 L24 12.6 C26.8 9.8 31.5 11.2 31.5 15 V30.5" mask="url(#mw-og-weave)" stroke="#4A5B7C" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <path d="M5.5 24 C10.5 19.2 14.8 25.4 20 22 C25.2 18.6 29.5 24.8 34.5 20" stroke="#9E8CB5" stroke-width="2.7" stroke-linecap="round" fill="none" />
  </g>

  <!-- Editorial wordmark and copy -->
  <text x="370" y="248" font-family="Georgia, 'Times New Roman', serif" font-size="84" font-weight="700" fill="#3E4F6E" letter-spacing="-1">MindWeave</text>
  <text x="370" y="314" font-family="Georgia, 'Times New Roman', serif" font-size="34" fill="#4A5B7C" fill-opacity="0.92">Weave your thoughts into stories of healing</text>
  <text x="370" y="366" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#5D626E">Private daily journaling, weekly stories, and gentle reflections.</text>

  <!-- Mood palette bar -->
  <g transform="translate(110, 468)">
    <rect x="0" y="0" width="184" height="16" rx="8" fill="#3E4F6E" />
    <rect x="198" y="0" width="184" height="16" rx="8" fill="#6E7F99" />
    <rect x="396" y="0" width="184" height="16" rx="8" fill="#C29FA3" />
    <rect x="594" y="0" width="184" height="16" rx="8" fill="#D8C39E" />
    <rect x="792" y="0" width="188" height="16" rx="8" fill="#6F9680" />
    <text x="0" y="46" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#5D626E" letter-spacing="0.5">mindweave.yoshiafk.dev</text>
  </g>
</svg>`;
await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(root, "public", "og-image.png"));

// Print dimensions and byte sizes
for (const rel of [
  "public/og-image.png",
  "public/icons/icon-192.png",
  "public/icons/icon-512.png",
  "public/icons/icon-maskable-512.png",
  "public/icons/apple-touch-icon.png",
]) {
  const full = path.join(root, rel);
  const meta = await sharp(full).metadata();
  const size = fs.statSync(full).size;
  console.log(`${rel}: ${meta.width}x${meta.height} (${(size / 1024).toFixed(1)} KB)`);
}
