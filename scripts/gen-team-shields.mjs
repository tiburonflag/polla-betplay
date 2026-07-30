import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const teams = {
  'alianza-valledupar': { c: '#006633', t: 'AV' },
  america: { c: '#C8102E', t: 'AME' },
  bucaramanga: { c: '#FFD100', t: 'BUC', tc: '#111' },
  nacional: { c: '#008043', t: 'NAC' },
  chico: { c: '#003DA5', t: 'CHI' },
  cucuta: { c: '#E31837', t: 'CUC' },
  tolima: { c: '#8B0000', t: 'TOL' },
  cali: { c: '#008043', t: 'CAL' },
  pasto: { c: '#003087', t: 'PAS' },
  pereira: { c: '#FFD700', t: 'PER', tc: '#111' },
  fortaleza: { c: '#003DA5', t: 'FOR' },
  dim: { c: '#C8102E', t: 'DIM' },
  'internacional-bogota': { c: '#111111', t: 'IB' },
  jaguares: { c: '#008043', t: 'JAG' },
  junior: { c: '#C8102E', t: 'JUN' },
  llaneros: { c: '#FF6600', t: 'LLA' },
  millonarios: { c: '#003DA5', t: 'MIL' },
  'once-caldas': { c: '#003DA5', t: 'ONC' },
  'santa-fe': { c: '#C8102E', t: 'SFE' },
  aguilas: { c: '#FFD700', t: 'AGU', tc: '#111' },
};

const dir = path.join(__dirname, '../public/teams');
fs.mkdirSync(dir, { recursive: true });

for (const [slug, { c, t, tc }] of Object.entries(teams)) {
  const fill = tc || '#fff';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"><path fill="${c}" d="M32 3 58 16v26c0 14-26 22-26 22S6 56 6 42V16L32 3z"/><text x="32" y="40" text-anchor="middle" fill="${fill}" font-size="14" font-family="Arial,sans-serif" font-weight="700">${t}</text></svg>`;
  fs.writeFileSync(path.join(dir, `${slug}.svg`), svg);
}

console.log('Generated', Object.keys(teams).length, 'shields in', dir);
