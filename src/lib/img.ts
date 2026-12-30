// Variantes leves das fotografias.
//
// Os originais vivem intactos em src/assets/ (e public/); no build,
// scripts/generate-images.mjs gera variantes WebP (400/800/1600w, q~80)
// em public/img/ com hash do conteúdo no nome e escreve
// image-manifest.json com as dimensões reais de cada imagem.
//
// imgSrc("porto-street") devolve o URL da maior variante; imgProps(src,
// sizes) monta src/srcSet/sizes/width/height para um <img>, resolvendo
// também uploads do admin com variantes (/media/<nome>-1600w ou
// /uploads/<nome>-1600w.webp). URLs desconhecidos (uploads antigos sem
// variantes, URLs externos) passam intactos, sem srcset inventado.
import manifestJson from "./image-manifest.json";

type Entry = { w: number; h: number; hash: string; widths: number[] };
const manifest = manifestJson as Record<string, Entry>;

const variantUrl = (name: string, entry: Entry, width: number) =>
  `/img/${name}-${entry.hash}-${width}.webp`;

/** URL da maior variante gerada de uma imagem de src/assets (ou public/images). */
export function imgSrc(name: string): string {
  const entry = manifest[name];
  if (!entry) return `/img/${name}.webp`;
  return variantUrl(name, entry, entry.widths[entry.widths.length - 1]);
}

type Resolved = { srcSet: string; width?: number; height?: number; at: (w: number) => string };

function resolve(src: string): Resolved | null {
  // Variante gerada no build: /img/<nome>-<hash>-<largura>.webp
  const generated = src.match(/^\/img\/(.+)-[0-9a-f]{8}-\d+\.webp$/);
  if (generated && manifest[generated[1]]) {
    const name = generated[1];
    const entry = manifest[name];
    return {
      srcSet: entry.widths.map((w) => `${variantUrl(name, entry, w)} ${w}w`).join(", "),
      width: entry.w,
      height: entry.h,
      at: (w) => variantUrl(name, entry, entry.widths.reduce((best, cur) => (Math.abs(cur - w) < Math.abs(best - w) ? cur : best))),
    };
  }
  // Upload do admin com variantes geradas no servidor:
  // /media/<nome>-1600w  ou  /uploads/<nome>-1600w.webp
  const upload = src.match(/^(\/(?:media|uploads)\/.+)-1600w(\.webp)?$/);
  if (upload) {
    const [, base, ext = ""] = upload;
    return {
      srcSet: [400, 800, 1600].map((w) => `${base}-${w}w${ext} ${w}w`).join(", "),
      at: (w) => `${base}-${w}w${ext}`,
    };
  }
  return null;
}

/**
 * Props responsivas para um <img>: srcset com as variantes disponíveis,
 * sizes da superfície e width/height reais (sem saltos de layout).
 * `fallbackWidth` é a variante usada no `src` (navegadores sem srcset).
 */
export function imgProps(
  src: string,
  sizes: string,
  fallbackWidth: 400 | 800 | 1600 = 800,
): { src: string; srcSet?: string; sizes?: string; width?: number; height?: number } {
  const r = resolve(src);
  if (!r) return { src };
  return { src: r.at(fallbackWidth), srcSet: r.srcSet, sizes, width: r.width, height: r.height };
}

/** srcset para preload do hero (link rel=preload imagesrcset). */
export function imgSrcSet(src: string): string | undefined {
  return resolve(src)?.srcSet;
}
