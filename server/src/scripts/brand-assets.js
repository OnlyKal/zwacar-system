/**
 * Génère toutes les déclinaisons du logo SengaCar à partir de l'image source
 * src/assets/brand/sengacar-logo-source.png (voiture au trait + « SENGA » noir + « CAR » or) :
 *
 *   - logo « sombre » : couleurs d'origine sur fond transparent (fonds clairs)
 *   - logo « clair »  : noir → blanc, or conservé (fonds sombres : menu, connexion, PDF, emails)
 *   - icône carrée    : image officielle sengacar-icon-source.png (favicon, icônes d'application)
 *
 * Usage : npm run brand
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../../..');
const out = (...p) => path.join(ROOT, ...p);
const SRC = path.join(__dirname, '../assets/brand/sengacar-logo-source.png');
const LOGO_GOLD = [187, 159, 51]; // or du logo

/** Recolorise l'image : encre noire → `ink`, or → or du logo, blanc → transparent (anticrénelage conservé). */
async function recolor(ink, region) {
  let img = sharp(SRC).ensureAlpha();
  if (region) img = img.extract(region);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const o = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const [R, G, B, A] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    const gold = R - B > 40 && R > 90;
    const a = gold ? Math.min(1, (255 - B) / (255 - LOGO_GOLD[2])) : Math.min(1, (255 - Math.min(R, G, B)) / 235);
    const c = gold ? LOGO_GOLD : ink;
    o[i] = c[0];
    o[i + 1] = c[1];
    o[i + 2] = c[2];
    o[i + 3] = Math.round(a * (A / 255) * 255);
  }
  return sharp(o, { raw: info }).png().trim({ threshold: 1 });
}

async function write(pipeline, file, width) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let p = sharp(await pipeline.toBuffer());
  if (width) p = p.resize({ width, withoutEnlargement: true });
  await p.png({ compressionLevel: 9 }).toFile(file);
}

/** Icône carrée : voiture blanche centrée sur fond doré. */
/** Icône officielle (image carrée fournie : logo SengaCar sur fond blanc), utilisée telle quelle. */
const ICON_SRC = path.join(__dirname, '../assets/brand/sengacar-icon-source.png');
async function icon(size, { opaque = false } = {}) {
  // Fond blanc garanti (icônes iOS : aucune transparence autorisée).
  let img = sharp(ICON_SRC).resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 }, kernel: 'lanczos3' });
  img = opaque ? img.flatten({ background: '#ffffff' }).removeAlpha() : img.flatten({ background: '#ffffff' });
  return img.png({ compressionLevel: 9 });
}

async function main() {
  const done = [];
  const dark = () => recolor([22, 20, 15]);
  const light = () => recolor([255, 255, 255]);

  // Web Admin
  await write(await dark(), out('web/public/brand/logo-dark.png'), 1200);
  await write(await light(), out('web/public/brand/logo-light.png'), 1200);
  for (const [f, s, o] of [['favicon-32.png', 32, {}], ['favicon-192.png', 192, {}], ['apple-touch-icon.png', 180, { opaque: true }], ['icon-512.png', 512, {}]]) {
    await (await icon(s, o)).toFile(out('web/public', f));
  }
  // favicon.ico (PNG 16, 32 et 48 px dans un conteneur ICO) : demandé d'office par les navigateurs.
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map(async (sz) => (await icon(sz)).toBuffer()));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((sz, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(sz, e);
    head.writeUInt8(sz, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(pngs[i].length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  fs.writeFileSync(out('web/public/favicon.ico'), Buffer.concat([head, ...pngs]));
  for (const old of ['favicon.svg', 'logo.svg', 'logo-512.png']) fs.rmSync(out('web/public', old), { force: true });
  done.push('web/public (brand/logo-dark.png, brand/logo-light.png, favicon-32/192, apple-touch-icon, icon-512)');

  // Serveur : PDF et emails (en-têtes sombres)
  await write(await light(), path.join(__dirname, '../assets/brand/logo-light.png'), 900);
  await write(await dark(), path.join(__dirname, '../assets/brand/logo-dark.png'), 900);
  await write(await light(), path.join(__dirname, '../assets/logo-email.png'), 360);
  done.push('server/src/assets (logo PDF, logo email)');

  // Mobile : logos de l'application
  await write(await light(), out('mobile/assets/brand/logo-light.png'), 900);
  await write(await dark(), out('mobile/assets/brand/logo-dark.png'), 900);
  await (await icon(512, {})).toFile(out('mobile/assets/brand/icon.png'));

  // Icônes iOS (opaques, carrées) — tailles déduites des noms de fichiers
  const iosDir = out('mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset');
  if (fs.existsSync(iosDir)) {
    for (const f of fs.readdirSync(iosDir).filter((n) => n.endsWith('.png'))) {
      const m = f.match(/(\d+(?:\.\d+)?)x\d+(?:\.\d+)?@(\d)x/);
      if (m) await (await icon(Math.round(Number(m[1]) * Number(m[2])), { opaque: true })).toFile(path.join(iosDir, f));
    }
  }
  // Icônes Android
  for (const [d, s] of Object.entries({ mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 })) {
    const dir = out(`mobile/android/app/src/main/res/mipmap-${d}`);
    if (fs.existsSync(dir)) await (await icon(s, {})).toFile(path.join(dir, 'ic_launcher.png'));
  }
  done.push('mobile (assets/brand, icônes iOS et Android)');
  console.log('[brand] fichiers générés :\n  - ' + done.join('\n  - '));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
