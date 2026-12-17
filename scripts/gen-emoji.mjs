// Génère src/generated/emoji.ts : les emojis utilisés dans l'app, dessinés en
// SVG (Fluent Emoji Flat, licence MIT) pour un rendu identique sur tous les
// téléphones. Lancé automatiquement avant chaque build.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const set = require('@iconify-json/fluent-emoji-flat/icons.json');
const chars = require('@iconify-json/fluent-emoji-flat/chars.json');
// emojis absents de chars.json (variantes de couleur de peau par défaut)
const EXTRA = { '1f449': 'backhand-index-pointing-right' };

const RE = /(?:[0-9#*]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F?))*)/gu;

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (p.includes(`${path.sep}generated`)) continue;
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(f)) files.push(p);
  }
})(path.join(root, 'src'));

const found = new Set();
for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(RE)) found.add(m[0].replace(/\uFE0F/g, ''));

const hex = (e) => [...e].map((c) => c.codePointAt(0).toString(16)).join('-');
const out = {};
const missing = [];
for (const e of [...found].sort()) {
  const h = hex(e);
  let name = chars[h] || EXTRA[h];
  while (name && !set.icons[name] && set.aliases?.[name]) name = set.aliases[name].parent;
  const icon = name && set.icons[name];
  if (!icon) {
    missing.push(e);
    continue;
  }
  const w = icon.width || set.width || 32;
  const hgt = icon.height || set.height || 32;
  out[e] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}">${icon.body}</svg>`;
}

const body =
  '// Fichier généré par scripts/gen-emoji.mjs — ne pas modifier à la main.\n' +
  '// Icônes : Fluent Emoji Flat (Microsoft, licence MIT).\n' +
  `export const EMOJI: Record<string, string> = ${JSON.stringify(out, null, 0)};\n`;
const target = path.join(root, 'src/generated/emoji.ts');
const prev = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
if (prev !== body) fs.writeFileSync(target, body);
console.log(`emoji: ${Object.keys(out).length} icônes (${(body.length / 1024).toFixed(0)} Ko)` + (missing.length ? `, sans icône : ${missing.join(' ')}` : ''));
