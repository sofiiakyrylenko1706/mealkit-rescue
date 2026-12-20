// Draws the product photos (stylised top-down bowls) as large JPEGs.
// The "before" store ships these straight from /public at full size.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const W = 2400, H = 1800;
const dishes = {
  'miso-salmon-bowl': { bg: '#F3E7D8', bowl: '#2F3B45', base: '#F7F3EA', bits: ['#F08A5D', '#F4A261', '#7DB46C', '#1D1D1D', '#E9C46A'] },
  'green-curry': { bg: '#E8EFE0', bowl: '#E7E1D3', base: '#9CBF5A', bits: ['#5E8C31', '#F5F0E1', '#6B3E75', '#E63946', '#CFE3A4'] },
  'harissa-chicken': { bg: '#F6E2D3', bowl: '#3A2E2A', base: '#C8553D', bits: ['#E9A23B', '#F2D0A4', '#8C1C13', '#FFF8E8', '#6A994E'] },
  'mushroom-risotto': { bg: '#EFE8DD', bowl: '#FFFFFF', base: '#E9DDBE', bits: ['#8B5E3C', '#5C4033', '#A47148', '#6A994E', '#F2E9D8'] },
  'beef-tacos': { bg: '#F7E9C9', bowl: '#264653', base: '#E9C46A', bits: ['#7F4F24', '#E76F51', '#2A9D8F', '#F4F1DE', '#F4A261'] },
  'halloumi-salad': { bg: '#E6F0EC', bowl: '#F4F1EA', base: '#B5C99A', bits: ['#F2D49B', '#E07A5F', '#9B2335', '#718355', '#F28F3B'] },
  'prawn-noodles': { bg: '#F4E4DA', bowl: '#1F2A44', base: '#F1D7A6', bits: ['#F28482', '#84A59D', '#F6BD60', '#2F3E46', '#F5CAC3'] },
  'lentil-dal': { bg: '#F7E7CE', bowl: '#5B3A29', base: '#E9A23B', bits: ['#3E7C17', '#F4E3B5', '#8C3A1B', '#D96C06', '#FFF4E0'] },
};

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function svg(name, d) {
  const r = rnd([...name].reduce((a, c) => a + c.charCodeAt(0), 7) * 99991);
  const cx = W / 2, cy = H / 2 + 20, R = 640;
  let bits = '';
  for (let i = 0; i < 140; i++) {
    const a = r() * Math.PI * 2, dist = Math.sqrt(r()) * (R - 150);
    const x = cx + Math.cos(a) * dist, y = cy + Math.sin(a) * dist;
    const c = d.bits[Math.floor(r() * d.bits.length)];
    const w = 30 + r() * 90, h = 20 + r() * 60, rot = r() * 180;
    bits += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2.2}" fill="${c}" transform="rotate(${rot} ${x} ${y})" opacity="${0.85 + r() * 0.15}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="40%" cy="35%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
    <filter id="s"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="${d.bg}"/>
  <ellipse cx="${cx + 40}" cy="${cy + 60}" rx="${R + 90}" ry="${R + 70}" fill="#000" opacity=".18" filter="url(#s)"/>
  <circle cx="${cx}" cy="${cy}" r="${R + 70}" fill="${d.bowl}"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="${d.base}"/>
  ${bits}
  <circle cx="${cx}" cy="${cy}" r="${R + 70}" fill="url(#g)"/>
  <rect x="${cx + R + 160}" y="${cy - 520}" width="54" height="1040" rx="27" fill="#C9B79C" transform="rotate(12 ${cx} ${cy})"/>
</svg>`;
}

mkdirSync('assets/originals', { recursive: true });
for (const [name, d] of Object.entries(dishes)) {
  // grain, so the photos weigh what real unoptimised photos weigh
  const noise = Buffer.alloc(W * H * 3);
  const r = rnd(name.length * 7919);
  for (let i = 0; i < noise.length; i++) noise[i] = 118 + Math.floor(r() * 20);
  const grain = await sharp(noise, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  await sharp(Buffer.from(svg(name, d)))
    .composite([{ input: grain, blend: 'overlay' }])
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4' })
    .toFile(`assets/originals/${name}.jpg`);
  console.log('wrote', name);
}
