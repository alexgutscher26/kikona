const sharp = require('sharp');

const WIDTH = 1200;
const HEIGHT = 630;
const GLOBE = '.freebuff/globe-new-light.png';
const OUTPUT = 'public/og/components/globe-3d.jpg';

const run = async () => {
  const posterWidth = 528;
  const posterHeight = 330;
  const posterLeft = 610;
  const posterTop = 130;

  const globe = await sharp(GLOBE).resize(330, 330, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
  const poster = await sharp({
    create: { width: posterWidth, height: posterHeight, channels: 4, background: '#ffffff' }
  })
    .composite([{ input: globe, left: 99, top: 0 }])
    .png()
    .toBuffer();

  const mask = Buffer.from(
    `<svg width="${posterWidth}" height="${posterHeight}"><rect width="${posterWidth}" height="${posterHeight}" rx="12" fill="#ffffff"/></svg>`
  );
  const rounded = await sharp(poster)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    <defs>
      <radialGradient id="glow" cx="0.72" cy="0.42" r="0.55">
        <stop offset="0" stop-color="#ece9ff" stop-opacity="1"/>
        <stop offset="1" stop-color="#fbfaf8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="#fbfaf8"/>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
    <rect x="${posterLeft - 10}" y="${posterTop - 10}" width="${posterWidth + 20}" height="${
      posterHeight + 20
    }" rx="20" fill="#ffffff" stroke="#c4b5fd" stroke-width="1.5"/>
    <g stroke="#8b5cf6" stroke-width="1.5" fill="#ffffff">
      <rect x="${posterLeft - 15}" y="${posterTop - 15}" width="10" height="10"/>
      <rect x="${posterLeft + posterWidth + 5}" y="${posterTop - 15}" width="10" height="10"/>
      <rect x="${posterLeft - 15}" y="${posterTop + posterHeight + 5}" width="10" height="10"/>
      <rect x="${posterLeft + posterWidth + 5}" y="${posterTop + posterHeight + 5}" width="10" height="10"/>
    </g>
    <text x="64" y="92" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="26" font-weight="600" fill="#18181b">Kinora</text>
    <text x="62" y="342" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="70" font-weight="700" letter-spacing="-1" fill="#111114">Globe 3D</text>
    <text x="64" y="396" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="400" fill="#52525b">Free animated component for React/Next.js</text>
    <text x="64" y="440" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="500" fill="#8b8b96">Drag to spin · city arcs · hovering pins</text>
  </svg>`);

  await sharp(background)
    .composite([{ input: rounded, left: posterLeft, top: posterTop }])
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4' })
    .toFile(OUTPUT);

  console.log('wrote', OUTPUT);
};

run();
