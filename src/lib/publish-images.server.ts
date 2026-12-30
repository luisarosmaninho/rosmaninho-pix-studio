/**
 * Fotografias novas no «Publicar no GitHub» — só servidor.
 *
 * As fotografias carregadas no admin vivem na tabela `site_images` e os
 * configs apontam para `/media/<nome>`. Ao publicar, incluímos também
 * essas fotografias no commit, em `public/uploads/<nome>.<ext>`, e os
 * JSON do commit passam a apontar para `/uploads/…`. Assim, um deploy
 * novo a partir do GitHub serve as fotografias mesmo sem a BD antiga.
 * A BD do site ao vivo não muda: continua a servir `/media/…`.
 *
 * Regras:
 * - Só imagens REFERENCIADAS nos configs (órfãs ficam de fora).
 * - Referência a variante (`-1600w`) traz também as irmãs 400/800, para
 *   o srcset de src/lib/img.ts funcionar a partir de /uploads/.
 * - Limite por ficheiro (o mesmo do upload) e limite total do commit.
 * - Se uma imagem referenciada faltar ou for demasiado grande, o
 *   publicar FALHA com mensagem clara — nunca publica JSON a apontar
 *   para fotografias que não foram.
 */
import { MAX_IMAGE_SIZE_BYTES } from "./upload-limits";

export type PublishImageFile = { path: string; data: Buffer };
export type ReadImage = (name: string) => Promise<{ contentType: string; data: Buffer } | null>;

const MAX_TOTAL_BYTES = 95 * 1024 * 1024; // margem para o limite de blobs do GitHub

const EXT_BY_CONTENT_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const MEDIA_REF = /\/media\/([A-Za-z0-9][A-Za-z0-9._-]*)/g;
const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export async function planPublishImages(
  configContents: Map<string, string>,
  readImage: ReadImage,
): Promise<{ contents: Map<string, string>; files: PublishImageFile[] }> {
  const refs = new Set<string>();
  for (const content of configContents.values()) {
    for (const m of content.matchAll(MEDIA_REF)) refs.add(m[1]);
  }

  const files: PublishImageFile[] = [];
  const seenPaths = new Set<string>();
  const rewrites = new Map<string, string>(); // /media/<nome> → /uploads/<ficheiro>
  let totalBytes = 0;

  const addFile = (filename: string, data: Buffer, label: string) => {
    if (data.length > MAX_IMAGE_SIZE_BYTES) {
      throw new Error(
        `A fotografia «${label}» tem ${(data.length / 1024 / 1024).toFixed(1)} MB e passa o limite de ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} MB para publicar no GitHub. Nada foi publicado.`
      );
    }
    totalBytes += data.length;
    if (totalBytes > MAX_TOTAL_BYTES) {
      throw new Error("As fotografias novas somam demasiado para um só publicar no GitHub. Nada foi publicado.");
    }
    const path = `public/uploads/${filename}`;
    if (!seenPaths.has(path)) {
      seenPaths.add(path);
      files.push({ path, data });
    }
  };

  for (const name of refs) {
    if (!SAFE_NAME.test(name) || name.includes("..")) continue;
    const variant = name.match(/^(.*)-(400|800|1600)w$/);

    if (variant) {
      const base = variant[1];
      const siblings = await Promise.all(
        [400, 800, 1600].map(async (w) => ({ w, img: await readImage(`${base}-${w}w`) }))
      );
      const main = siblings.find((s) => s.w === Number(variant[2]))?.img;
      if (!main) {
        throw new Error(`A fotografia «${name}» está nos textos mas não está guardada. Nada foi publicado — volta a carregá-la no admin, por favor.`);
      }
      if (siblings.every((s) => s.img)) {
        for (const s of siblings) addFile(`${base}-${s.w}w.webp`, s.img!.data, name);
        rewrites.set(`/media/${name}`, `/uploads/${name}.webp`);
      } else {
        // Sem as irmãs, publica só esta sem o sufixo de variante, para o
        // site não montar um srcset com tamanhos que não existem.
        const ext = EXT_BY_CONTENT_TYPE[main.contentType] ?? ".webp";
        addFile(`${base}${ext}`, main.data, name);
        rewrites.set(`/media/${name}`, `/uploads/${base}${ext}`);
      }
      continue;
    }

    const img = await readImage(name);
    if (!img) {
      throw new Error(`A fotografia «${name}» está nos textos mas não está guardada. Nada foi publicado — volta a carregá-la no admin, por favor.`);
    }
    const ext = EXT_BY_CONTENT_TYPE[img.contentType];
    if (!ext) {
      throw new Error(`A fotografia «${name}» tem um formato que não sei publicar (${img.contentType}). Nada foi publicado.`);
    }
    addFile(`${name}${ext}`, img.data, name);
    rewrites.set(`/media/${name}`, `/uploads/${name}${ext}`);
  }

  const contents = new Map<string, string>();
  for (const [filename, content] of configContents) {
    let rewritten = content;
    // Mais compridos primeiro, para /media/x-1600w não ser apanhado por /media/x.
    for (const [from, to] of [...rewrites].sort((a, b) => b[0].length - a[0].length)) {
      rewritten = rewritten.split(from).join(to);
    }
    contents.set(filename, rewritten);
  }

  return { contents, files };
}
