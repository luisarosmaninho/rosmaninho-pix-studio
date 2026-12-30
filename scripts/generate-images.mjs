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
 * - Favicon/ícones (32/180/192/512) só com o «R» isolado do logótipo
 *   original, creme sobre castanho escuro; imagens OG (1200x630,
 *   JPEG q80) dos originais em public/.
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
  const wanted = name.startsWith("logo-") ? [200, 400] : WIDTHS;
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

/**
 * Isola o «R» do logótipo original (src/assets/logo-header-dark.png):
 * é a componente ligada de píxeis opacos que contém a haste do R.
 * As letras seguintes («osmaninho») são componentes separadas e ficam
 * de fora. Devolve o recorte RGBA justo ao R, nas cores originais
 * (castanho quase preto) ou repintado a creme para fundos escuros.
 */
async function extractR(recolor) {
  const src = path.join(root, "src", "assets", "logo-header-dark.png");
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const alphaAt = (x, y) => data[(y * W + x) * 4 + 3];
  // Semente na haste do R (proporções do logótipo 808x375).
  let seed = null;
  outer: for (let r = 0; r < 60; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const x = Math.round(W * 0.043) + dx;
        const y = Math.round(H * 0.4) + dy;
        if (x >= 0 && y >= 0 && x < W && y < H && alphaAt(x, y) > 10) {
          seed = [x, y];
          break outer;
        }
      }
    }
  }
  if (!seed) throw new Error("Não encontrei o R no logótipo original");
  const seen = new Uint8Array(W * H);
  const stack = [seed];
  seen[seed[1] * W + seed[0]] = 1;
  let minX = W, maxX = 0, minY = H, maxY = 0;
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const i = ny * W + nx;
        if (seen[i] || alphaAt(nx, ny) <= 10) continue;
        seen[i] = 1;
        stack.push([nx, ny]);
      }
    }
  }
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y + minY) * W + (x + minX)) * 4;
      const di = (y * w + x) * 4;
      if (!seen[(y + minY) * W + (x + minX)]) continue;
      if (recolor) {
        out[di] = recolor[0];
        out[di + 1] = recolor[1];
        out[di + 2] = recolor[2];
      } else {
        out[di] = data[si];
        out[di + 1] = data[si + 1];
        out[di + 2] = data[si + 2];
      }
      out[di + 3] = data[si + 3];
    }
  }
  return { data: out, width: w, height: h, src };
}

const CREAM = [243, 234, 220]; // creme do tema escuro
const DARK_BG = { r: 23, g: 16, b: 12, alpha: 1 }; // castanho quase preto do site

/** Favicon/ícones só com o «R» (a faixa de cima mantém o logótipo completo). */
async function rMarkAndIcons() {
  const cream = await extractR(CREAM);
  const rawOpts = (r) => ({ raw: { width: r.width, height: r.height, channels: 4 } });

  // Favicon/ícones: R creme sobre o castanho escuro do site — lê-se
  // tanto na tab clara como na escura do Chrome.
  const jobs = [
    ["favicon-32.png", 32],
    ["favicon-180.png", 180], // apple-touch-icon
    ["icon-192.png", 192],
    ["icon-512.png", 512],
  ];
  for (const [outName, size] of jobs) {
    const out = path.join(OUT_DIR, outName);
    if (isFresh(out, cream.src)) continue;
    const rH = Math.round(size * (size <= 32 ? 0.8 : 0.72));
    const rBuf = await sharp(cream.data, rawOpts(cream))
      .resize({ height: rH, kernel: "lanczos3" })
      .png()
      .toBuffer();
    const rMeta = await sharp(rBuf).metadata();
    await sharp({
      create: { width: size, height: size, channels: 4, background: DARK_BG },
    })
      .composite([
        {
          input: rBuf,
          left: Math.round((size - rMeta.width) / 2),
          top: Math.round((size - rH) / 2),
        },
      ])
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
await rMarkAndIcons();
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
