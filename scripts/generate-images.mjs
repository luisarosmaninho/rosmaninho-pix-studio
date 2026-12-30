#!/usr/bin/env node
/**
 * Gera variantes WebP leves das fotografias originais (que ficam intactas
 * em src/assets/ e public/) para public/img/, no build (prebuild/predev).
 *
 * - 400w / 800w para grelhas, capas e miniaturas; 1600w para visualizador
 *   e hero. Qualidade ~80, sem upscale (withoutEnlargement).
 * - Nomes com hash do conteúdo do original (<nome>-<hash>-<largura>.webp)
 *   para poderem ter cache imutável de longa duração: se a fotografia for
 *   substituída, o hash muda e o URL também.
 * - Favicon/ícones (32/180/192/512) e imagens OG (1200x630, JPEG q80)
 *   gerados a partir dos originais em public/.
 * - Escreve src/lib/image-manifest.json (texto, versionado) com dimensões
 *   reais e larguras disponíveis de cada imagem; src/lib/img.ts usa-o
 *   para montar srcset/sizes e width/height.
 * - public/img/ está no .gitignore: nenhuma variante entra no git.
 * - Incremental: salta saídas mais recentes do que o original.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(root, "public", "img");
const MANIFEST_PATH = path.join(root, "src", "lib", "image-manifest.json");
const WIDTHS = [400, 800, 1600];
const QUALITY = 80;

fs.mkdirSync(OUT_DIR, { recursive: true });

const isFresh = (out, src) => {
  try {
    return fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;
  } catch {
    return false;
  }
};

const hashOf = (file) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);

/** Fotografias e logótipos: src/assets/* + fundos de vídeo em public/images/. */
function collectSources() {
  const sources = [];
  const assetsDir = path.join(root, "src", "assets");
  for (const file of fs.readdirSync(assetsDir).sort()) {
    if (/\.(jpe?g|png)$/i.test(file)) {
      sources.push({ name: file.replace(/\.[^.]+$/, ""), file: path.join(assetsDir, file) });
    }
  }
  const bgDir = path.join(root, "public", "images");
  if (fs.existsSync(bgDir)) {
    for (const file of fs.readdirSync(bgDir).sort()) {
      if (/\.(jpe?g|png)$/i.test(file)) {
        sources.push({ name: file.replace(/\.[^.]+$/, ""), file: path.join(bgDir, file) });
      }
    }
  }
  return sources;
}

async function variantsFor({ name, file }) {
  const meta = await sharp(file).metadata();
  const hash = hashOf(file);
  // Logótipos do cabeçalho são mostrados pequenos (h-11/h-14): 400w chega.
  const wanted = name.startsWith("logo-") ? [400] : WIDTHS;
  // Sem upscale: larguras acima do original colapsam na largura real.
  const widths = [...new Set(wanted.map((w) => Math.min(w, meta.width)))].sort((a, b) => a - b);
  for (const w of widths) {
    const out = path.join(OUT_DIR, `${name}-${hash}-${w}.webp`);
    if (isFresh(out, file)) continue;
    await sharp(file)
      .rotate() // respeita a orientação EXIF
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 4 })
      .toFile(out);
  }
  return { name, entry: { w: meta.width, h: meta.height, hash, widths } };
}

async function faviconAndIcons() {
  const src = path.join(root, "public", "favicon.png");
  if (!fs.existsSync(src)) return;
  const jobs = [
    ["favicon-32.png", 32],
    ["favicon-180.png", 180], // apple-touch-icon
    ["icon-192.png", 192],
    ["icon-512.png", 512],
  ];
  for (const [outName, size] of jobs) {
    const out = path.join(OUT_DIR, outName);
    if (isFresh(out, src)) continue;
    await sharp(src)
      .resize({ width: size, height: size, fit: "cover" })
      .png({ compressionLevel: 9 })
      .toFile(out);
  }
}

async function ogImages() {
  const ogDir = path.join(root, "public", "og");
  if (!fs.existsSync(ogDir)) return;
  for (const file of fs.readdirSync(ogDir).sort()) {
    if (!/\.jpe?g$/i.test(file)) continue;
    const src = path.join(ogDir, file);
    const out = path.join(OUT_DIR, `og-${file.replace(/\.[^.]+$/, "")}.jpg`);
    if (isFresh(out, src)) continue;
    await sharp(src)
      .rotate()
      .resize({ width: 1200, height: 630, fit: "cover" })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(out);
  }
}

async function pool(items, size, fn) {
  const results = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx]);
      }
    }),
  );
  return results;
}

const started = Date.now();
const sources = collectSources();
const results = await pool(sources, 4, variantsFor);
await faviconAndIcons();
await ogImages();

const manifest = {};
for (const { name, entry } of results.sort((a, b) => a.name.localeCompare(b.name))) {
  manifest[name] = entry;
}
const manifestJson = JSON.stringify(manifest, null, 2) + "\n";
if (!fs.existsSync(MANIFEST_PATH) || fs.readFileSync(MANIFEST_PATH, "utf-8") !== manifestJson) {
  fs.writeFileSync(MANIFEST_PATH, manifestJson);
}
console.log(
  `[imagens] ${sources.length} originais -> variantes WebP em public/img/ (${((Date.now() - started) / 1000).toFixed(1)}s)`,
);
