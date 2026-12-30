import { createServerFn } from "@tanstack/react-start";
import fs from "fs";
import path from "path";
import { readConfig, writeConfig, syncDbToJson, getConfigFilenames, saveImageToDb, hasDb } from "./db";
import { MAX_IMAGE_SIZE_BYTES } from "./upload-limits";
import { checkAdminPassword as checkPassword } from "./admin-auth";
import { categories as staticCategories, photos as staticPhotos } from "./photos";
import type { Category, Photo } from "./photos";
import { journal as staticJournal } from "./journal";
import type { JournalEntry } from "./journal";
import { notas as staticNotas } from "./notas";
import type { Nota } from "./notas";
import { CHROME_DEFAULTS, type ChromeConfig } from "./chrome-config";

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Read a config from DB. If not in DB, migrate from legacy JSON file and write
 * it to DB so future reads skip the file. Falls back to codeDefault if neither
 * DB nor file has data.
 */
async function cfg<T>(key: string, legacyPath: string, codeDefault: T): Promise<T> {
  const fromDb = await readConfig<T | null>(key, null);
  if (fromDb !== null) return fromDb;

  // Migration: try to pull existing JSON file into DB
  try {
    const raw = JSON.parse(fs.readFileSync(legacyPath, "utf-8")) as T;
    await writeConfig(key, raw);
    return raw;
  } catch {
    return codeDefault;
  }
}

// ── Categories ────────────────────────────────────────────────────────────────

export type CategoryOverrides = Partial<Omit<Category, "slug" | "cover">>;
type CategoriesConfig = Record<string, CategoryOverrides>;

const CATEGORIES_JSON = path.join(process.cwd(), "categories-config.json");

export const getCategories = createServerFn({ method: "GET" }).handler(async (): Promise<Category[]> => {
  const overrides = await cfg<CategoriesConfig>("categories", CATEGORIES_JSON, {});
  return staticCategories.map((cat) => ({ ...cat, ...overrides[cat.slug] }));
});

export const saveCategoryTexts = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; slug: string; data: CategoryOverrides })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const overrides = await cfg<CategoriesConfig>("categories", CATEGORIES_JSON, {});
    overrides[data.slug] = data.data;
    await writeConfig("categories", overrides);
    return { ok: true };
  });

// ── Photos meta ───────────────────────────────────────────────────────────────

export type PhotoMetaOverride = { title: string; description: string; conditions: string; date: string; location: string };
type PhotosMetaConfig = Record<string, Partial<PhotoMetaOverride>>;

const PHOTOS_META_JSON = path.join(process.cwd(), "photos-meta-config.json");
const NEW_PHOTOS_JSON = path.join(process.cwd(), "new-photos-config.json");

export type NewPhotoEntry = {
  id: string;
  src: string;
  title: string;
  category: string;
  orientation: "portrait" | "landscape" | "square";
  description: string;
  conditions: string;
  date: string;
  location: string;
};

async function readNewPhotos(): Promise<NewPhotoEntry[]> {
  return cfg<NewPhotoEntry[]>("new_photos", NEW_PHOTOS_JSON, []);
}

export const getPhotosWithMeta = createServerFn({ method: "GET" }).handler(async (): Promise<Photo[]> => {
  const overrides = await cfg<PhotosMetaConfig>("photos_meta", PHOTOS_META_JSON, {});
  const staticWithMeta = staticPhotos.map((photo) => {
    const ov = overrides[photo.id];
    if (!ov) return photo;
    return {
      ...photo,
      title: ov.title ?? photo.title,
      meta: {
        description: ov.description ?? photo.meta.description,
        ...(ov.conditions ? { conditions: ov.conditions } : photo.meta.conditions ? { conditions: photo.meta.conditions } : {}),
        ...(ov.date ? { date: ov.date } : {}),
        ...(ov.location ? { location: ov.location } : {}),
      },
    };
  });
  const newPhotos = (await readNewPhotos()).map((np) => ({
    id: np.id,
    src: np.src,
    title: np.title,
    category: np.category as Photo["category"],
    orientation: (np.orientation ?? "landscape") as Photo["orientation"],
    meta: {
      description: np.description,
      ...(np.conditions ? { conditions: np.conditions } : {}),
      ...(np.date ? { date: np.date } : {}),
      ...(np.location ? { location: np.location } : {}),
    },
  }));
  return [...staticWithMeta, ...newPhotos];
});

export const getNewPhotos = createServerFn({ method: "GET" }).handler(async (): Promise<NewPhotoEntry[]> => {
  return readNewPhotos();
});

export const savePhotoMeta = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; photoId: string; title: string; description: string; conditions: string; date: string; location: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const staticIds = new Set(staticPhotos.map((p) => p.id));
    if (staticIds.has(data.photoId)) {
      const overrides = await cfg<PhotosMetaConfig>("photos_meta", PHOTOS_META_JSON, {});
      overrides[data.photoId] = { title: data.title, description: data.description, conditions: data.conditions, date: data.date, location: data.location };
      await writeConfig("photos_meta", overrides);
    } else {
      const newPhotos = await readNewPhotos();
      const idx = newPhotos.findIndex((p) => p.id === data.photoId);
      if (idx !== -1) {
        newPhotos[idx] = { ...newPhotos[idx], title: data.title, description: data.description, conditions: data.conditions, date: data.date, location: data.location };
        await writeConfig("new_photos", newPhotos);
      }
    }
    return { ok: true };
  });

export const addNewPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; photo: NewPhotoEntry })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const existing = await readNewPhotos();
    if (existing.find((p) => p.id === data.photo.id)) throw new Error("Já existe uma foto com este ID.");
    existing.push(data.photo);
    await writeConfig("new_photos", existing);
    return { ok: true };
  });

export const deleteNewPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; photoId: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const updated = (await readNewPhotos()).filter((p) => p.id !== data.photoId);
    await writeConfig("new_photos", updated);
    return { ok: true };
  });

// ── Journal ───────────────────────────────────────────────────────────────────

export type JournalEntryEditable = Pick<JournalEntry, "slug" | "date" | "location" | "title" | "excerpt" | "body" | "photoTitle">;

type JournalFileConfig = {
  overrides: Record<string, Partial<JournalEntryEditable>>;
  newEntries: JournalEntry[];
};

const JOURNAL_JSON = path.join(process.cwd(), "journal-config.json");

function legacyJournalFallback(): JournalFileConfig {
  try {
    const raw = JSON.parse(fs.readFileSync(JOURNAL_JSON, "utf-8")) as Record<string, unknown>;
    if (raw && typeof raw.overrides === "object" && !Array.isArray(raw.overrides)) {
      return {
        overrides: (raw.overrides ?? {}) as Record<string, Partial<JournalEntryEditable>>,
        newEntries: Array.isArray(raw.newEntries) ? (raw.newEntries as JournalEntry[]) : [],
      };
    }
    return { overrides: raw as Record<string, Partial<JournalEntryEditable>>, newEntries: [] };
  } catch {
    return { overrides: {}, newEntries: [] };
  }
}

async function readJournalConfig(): Promise<JournalFileConfig> {
  const fromDb = await readConfig<JournalFileConfig | null>("journal", null);
  if (fromDb !== null) return fromDb;
  const legacy = legacyJournalFallback();
  await writeConfig("journal", legacy);
  return legacy;
}

const STATIC_SLUGS = new Set(staticJournal.map((e) => e.slug));

export const getJournal = createServerFn({ method: "GET" }).handler(async (): Promise<JournalEntry[]> => {
  const { overrides, newEntries } = await readJournalConfig();
  const withOverrides = staticJournal.map((entry) => {
    const ov = overrides[entry.slug];
    return ov ? { ...entry, ...ov } : entry;
  });
  return [...withOverrides, ...newEntries].sort((a, b) => b.date.localeCompare(a.date));
});

export const getNewJournalEntries = createServerFn({ method: "GET" }).handler(async (): Promise<JournalEntry[]> => {
  return (await readJournalConfig()).newEntries;
});

export const saveJournalEntry = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; slug: string; data: Partial<JournalEntryEditable> })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const cfg = await readJournalConfig();
    if (STATIC_SLUGS.has(data.slug)) {
      cfg.overrides[data.slug] = data.data;
    } else {
      const idx = cfg.newEntries.findIndex((e) => e.slug === data.slug);
      if (idx !== -1) {
        cfg.newEntries[idx] = { ...cfg.newEntries[idx], ...data.data, slug: data.slug };
      }
    }
    await writeConfig("journal", cfg);
    return { ok: true };
  });

export const addNewJournalEntry = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; entry: JournalEntry })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const config = await readJournalConfig();
    const existing = config.newEntries.findIndex((e) => e.slug === data.entry.slug);
    if (existing !== -1) throw new Error("Já existe uma entrada com este slug.");
    if (STATIC_SLUGS.has(data.entry.slug)) throw new Error("Este slug já está em uso.");
    config.newEntries.push(data.entry);
    await writeConfig("journal", config);
    return { ok: true };
  });

export const deleteNewJournalEntry = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; slug: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const config = await readJournalConfig();
    config.newEntries = config.newEntries.filter((e) => e.slug !== data.slug);
    await writeConfig("journal", config);
    return { ok: true };
  });

// ── Notas ─────────────────────────────────────────────────────────────────────

const NOTAS_JSON = path.join(process.cwd(), "notas-config.json");

export const getNotas = createServerFn({ method: "GET" }).handler(async (): Promise<Nota[]> => {
  return cfg<Nota[]>("notas", NOTAS_JSON, staticNotas);
});

export const saveNotas = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; notas: Nota[] })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    await writeConfig("notas", data.notas);
    return { ok: true };
  });

// ── Contacto ──────────────────────────────────────────────────────────────────

export type ContactoConfig = {
  tagline: string;
  introText: string;
  responseNote: string;
  notasPool: string[];
  email: string;
  instagram: string;
  sidebarQuote: string;
  footerLine1: string;
  footerLine2: string;
  footerLine3: string;
  confirmTitle: string;
  confirmText: string;
  sidebarImage: string;
};

export const CONTACTO_DEFAULTS: ContactoConfig = {
  tagline: "Diálogo · Coimbra",
  introText: "Não há tabelas nem pacotes. Não há respostas automáticas. Há uma conversa possível — sobre uma imagem, um lugar, um momento, ou uma impressão que queiras ter à parede.",
  responseNote: "Respondo quando o tempo deixar, com calma.",
  notasPool: [
    "Respondo melhor à tarde. De manhã o silêncio ainda não acabou.",
    "Leio cada mensagem duas vezes antes de responder.",
    "As melhores conversas começaram com muito pouco.",
    "Não tenho respostas automáticas. Tenho pausas.",
    "Prefiro uma mensagem longa a uma curta — mas aceito as duas.",
  ],
  email: "ola@rosmaninhofotografia.pt",
  instagram: "@luisarosmanih",
  sidebarQuote: "Não há pressa. Há uma conversa, se quiseres tê-la.",
  footerLine1: "não é só para contacto. é também para quem sabe o que procura.",
  footerLine2: "se souberes o nome certo, o arquivo abre-se.",
  footerLine3: "escrever aqui não é a única forma de entrar.",
  confirmTitle: "Recebido.",
  confirmText: "Fica descansado — li com atenção. Volto a ti em breve, por email, sem pressa.",
  sidebarImage: "",
};

const CONTACTO_JSON = path.join(process.cwd(), "contacto-config.json");

export const getContactoTexts = createServerFn({ method: "GET" }).handler(async (): Promise<ContactoConfig> => {
  const saved = await cfg<Partial<ContactoConfig>>("contacto", CONTACTO_JSON, {});
  return { ...CONTACTO_DEFAULTS, ...saved };
});

export const saveContactoTexts = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<ContactoConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<ContactoConfig>>("contacto", CONTACTO_JSON, {});
    await writeConfig("contacto", { ...current, ...rest });
    return { ok: true };
  });

// ── Portfolio Page ─────────────────────────────────────────────────────────────

export type PortfolioPageConfig = {
  headerTagline: string;
  headerQuote: string;
  closingLine1: string;
  closingLine2: string;
  closingLine3: string;
  coverUrbanas: string;
  coverNatureza: string;
  coverRetratos: string;
  coverIguarias: string;
};

export const PORTFOLIO_PAGE_DEFAULTS: PortfolioPageConfig = {
  headerTagline: "arquivo · quatro séries abertas",
  headerQuote: "Algumas imagens ficaram por causa da luz. Outras por causa das pessoas. Outras simplesmente recusaram desaparecer.",
  closingLine1: "fotografias são apenas metade do arquivo.",
  closingLine2: "o que não está na imagem pode estar noutro sítio.",
  closingLine3: "há um lado deste arquivo que não se vê — escreve-se.",
  coverUrbanas: "",
  coverNatureza: "",
  coverRetratos: "",
  coverIguarias: "",
};

const PORTFOLIO_PAGE_JSON = path.join(process.cwd(), "portfolio-page-config.json");

export const getPortfolioPageTexts = createServerFn({ method: "GET" }).handler(async (): Promise<PortfolioPageConfig> => {
  const saved = await cfg<Partial<PortfolioPageConfig>>("portfolio_page", PORTFOLIO_PAGE_JSON, {});
  return { ...PORTFOLIO_PAGE_DEFAULTS, ...saved };
});

export const savePortfolioPageTexts = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<PortfolioPageConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<PortfolioPageConfig>>("portfolio_page", PORTFOLIO_PAGE_JSON, {});
    await writeConfig("portfolio_page", { ...current, ...rest });
    return { ok: true };
  });

// ── Notas Page ────────────────────────────────────────────────────────────────

export type NotasPageConfig = {
  introLabel: string;
  introText: string;
  closingQuote: string;
  closingLine1: string;
  closingLine2: string;
  closingLine3: string;
};

export const NOTAS_PAGE_DEFAULTS: NotasPageConfig = {
  introLabel: "campo",
  introText: "Pequenas observações arrancadas de um caderno — escritas no terreno, à mesa, algures entre uma fotografia e a próxima. Não cabem numa imagem, mas também não desaparecem.",
  closingQuote: "O campo não é apenas o lugar onde se fotografa. É o estado de atenção que se leva para qualquer sítio.",
  closingLine1: "escreve. às vezes é assim que se chega a sítios novos.",
  closingLine2: "algumas notas não estão aqui. estão noutro sítio qualquer.",
  closingLine3: "há pensamentos que só aparecem quando os procuras pelo nome.",
};

const NOTAS_PAGE_JSON = path.join(process.cwd(), "notas-page-config.json");

export const getNotasPageTexts = createServerFn({ method: "GET" }).handler(async (): Promise<NotasPageConfig> => {
  const saved = await cfg<Partial<NotasPageConfig>>("notas_page", NOTAS_PAGE_JSON, {});
  return { ...NOTAS_PAGE_DEFAULTS, ...saved };
});

export const saveNotasPageTexts = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<NotasPageConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<NotasPageConfig>>("notas_page", NOTAS_PAGE_JSON, {});
    await writeConfig("notas_page", { ...current, ...rest });
    return { ok: true };
  });

// ── Homepage ──────────────────────────────────────────────────────────────────

export type { ChromeConfig } from "./chrome-config";

const CHROME_JSON = path.join(process.cwd(), "chrome-config.json");

export const getChrome = createServerFn({ method: "GET" }).handler(async (): Promise<ChromeConfig> => {
  const saved = await cfg<Partial<ChromeConfig>>("chrome", CHROME_JSON, {});
  return { ...CHROME_DEFAULTS, ...saved };
});

export const saveChrome = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<ChromeConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<ChromeConfig>>("chrome", CHROME_JSON, {});
    await writeConfig("chrome", { ...current, ...rest });
    return { ok: true };
  });

// ── Image uploads ───────────────────────────────────────────────────────────
// Uploaded images are saved as real files under public/uploads/ so they are
// served statically in BOTH dev and production (Vite copies public/ into
// dist/client/ at build time) and can be committed to git for durability. The
// editing flow is: upload in the preview/workspace, then publish. Production's
// filesystem is ephemeral, so uploads there are refused with a clear message.
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const ALLOWED_IMG_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

// Identify the real image type from magic bytes. We never trust the
// client-declared contentType for the extension we serve the file as.
function sniffImageType(buf: Buffer): string | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (
    buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) return "image/png";
  if (buf.length >= 6) {
    const g = buf.toString("ascii", 0, 6);
    if (g === "GIF87a" || g === "GIF89a") return "image/gif";
  }
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP")
    return "image/webp";
  if (buf.length >= 24 && buf.toString("ascii", 4, 8) === "ftyp") {
    const brands = buf.toString("ascii", 8, 24);
    if (brands.includes("avif") || brands.includes("avis")) return "image/avif";
  }
  return null;
}

// Upper bound on decoded bytes for a base64 string, derived from its length and
// padding without actually decoding. This lets us reject oversized images before
// spending memory on Buffer.from. Buffer.from would ignore whitespace, so we do
// the same here to keep the estimate accurate.
function base64ByteUpperBound(b64: string): number {
  const clean = b64.replace(/\s/g, "");
  if (clean.length === 0) return 0;
  if (clean.length % 4 !== 0) return Infinity; // invalid, will be caught by Buffer.from
  let padding = 0;
  if (clean.endsWith("==")) padding = 2;
  else if (clean.endsWith("=")) padding = 1;
  return (clean.length / 4) * 3 - padding;
}

/**
 * Variantes WebP leves (400/800/1600w, q~80, sem upscale) de um upload,
 * geradas com sharp quando ele está disponível no servidor Node.
 * Devolve null se o sharp não existir (ex.: Workers, ou produção só com
 * dependências de runtime — o sharp é devDependency para o build) ou se
 * a imagem não for processável (GIF animado, etc.): nesse caso o upload
 * fica só com o original, como antes. O original é sempre guardado
 * intacto; as variantes são cópias adicionais.
 */
async function makeUploadVariants(
  buf: Buffer,
): Promise<{ width: number; data: Buffer }[] | null> {
  try {
    // Import dinâmico e opcional: nunca deve partir o arranque do servidor.
    const specifier = "sharp";
    const mod = (await import(/* @vite-ignore */ specifier)) as {
      default: (input: Buffer) => {
        rotate: () => {
          resize: (o: { width: number; withoutEnlargement: boolean }) => {
            webp: (o: { quality: number }) => { toBuffer: () => Promise<Buffer> };
          };
        };
      };
    };
    const sharp = mod.default;
    const variants: { width: number; data: Buffer }[] = [];
    for (const width of [400, 800, 1600]) {
      const data = await sharp(buf)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      variants.push({ width, data });
    }
    return variants;
  } catch {
    return null;
  }
}

export const uploadSiteImage = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) =>
      d as { password: string; filename: string; contentType: string; dataBase64: string },
  )
  .handler(async ({ data }): Promise<{ url: string }> => {
    checkPassword(data.password);
    const b64 = typeof data.dataBase64 === "string" ? data.dataBase64 : "";
    // Reject oversized payloads BEFORE decoding.
    if (base64ByteUpperBound(b64) > MAX_IMAGE_SIZE_BYTES) throw new Error(`Imagem demasiado grande (máx. ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} MB).`);
    const buf = Buffer.from(b64, "base64");
    if (buf.length === 0) throw new Error("Ficheiro vazio.");
    if (buf.length > MAX_IMAGE_SIZE_BYTES) throw new Error(`Imagem demasiado grande (máx. ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} MB).`);
    // Trust the file's magic bytes, not the client-declared MIME type.
    const sniffed = sniffImageType(buf);
    if (!sniffed) throw new Error("Ficheiro não é uma imagem válida (JPG, PNG, WebP, GIF ou AVIF).");
    const base =
      (data.filename || "imagem")
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "imagem";
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    // Preferred path: store the image in the database. This is durable on the
    // live (autoscale) site — whose filesystem is wiped on every restart — so
    // an upload in the admin is instantly online, no redeploy needed.
    if (hasDb()) {
      // Extension-less name so the URL flows to our /media handler rather than
      // being intercepted by the dev server's static-file handling.
      const name = `${base}-${unique}`;
      await saveImageToDb(name, sniffed, buf);
      // Variantes leves ao lado do original (<nome>-400w, -800w, -1600w);
      // o URL devolvido aponta para a maior e src/lib/img.ts monta o
      // srcset a partir desse sufixo. Sem sharp, devolve o original.
      const variants = sniffed === "image/gif" ? null : await makeUploadVariants(buf);
      if (variants) {
        for (const v of variants) {
          await saveImageToDb(`${name}-${v.width}w`, "image/webp", v.data);
        }
        return { url: `/media/${name}-1600w` };
      }
      return { url: `/media/${name}` };
    }

    // Fallback for local development without a database: write a real file to
    // public/uploads/ and serve it statically.
    const ext = ALLOWED_IMG_EXT[sniffed];
    const name = `${base}-${unique}${ext}`;
    await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.promises.writeFile(path.join(UPLOAD_DIR, name), buf);
    const variants = sniffed === "image/gif" ? null : await makeUploadVariants(buf);
    if (variants) {
      for (const v of variants) {
        await fs.promises.writeFile(
          path.join(UPLOAD_DIR, `${base}-${unique}-${v.width}w.webp`),
          v.data,
        );
      }
      return { url: `/uploads/${base}-${unique}-1600w.webp` };
    }
    return { url: `/uploads/${name}` };
  });

export type HomepageConfig = {
  // ── Hero ──
  heroImage: string;
  // ── Imagens editáveis ──
  autoraImage: string;
  darkroomImages: string[];
  filmFramesImages: string[];
  heroTagline: string;
  heroHeadlinePart1: string;
  heroHeadlineItalicWord: string;
  heroHeadlinePart2: string;
  heroSubtitle: string;
  archiveWhisper: string;
  coordinatesWhisper: string;
  heroVolumeLabel: string;
  heroCoordinatesLabel: string;
  heroYearLabel: string;
  heroScrollHint: string;
  heroCta1: string;
  heroCta2: string;
  // ── Manifesto ──
  manifestoText: string;
  // ── Autora ──
  autoraTituloLine1: string;
  autoraTituloItalic: string;
  autoraTituloLine2: string;
  autoraP1: string;
  autoraP2: string;
  autoraWhisper: string;
  autoraLink: string;
  // ── Fragmentos ──
  fragmentosTituloLine1: string;
  fragmentosTituloItalic: string;
  fragmentosSubtitulo: string;
  fragmentosLink: string;
  // ── Citação ──
  citacao: string;
  citacaoWhisper: string;
  citacaoFootnote: string;
  // ── Contactos (film strip) ──
  contactosTituloLine1: string;
  contactosTituloItalic: string;
  contactosSubtexto: string;
  // ── Sala de revelação ──
  salaHint: string;
  salaSubhint: string;
  // ── Diálogo ──
  dialogoWhisper: string;
  dialogoTituloAntes: string;
  dialogoTituloItalic: string;
  dialogoTituloDepois: string;
  dialogoTexto: string;
  dialogoCta: string;
  // ── Nota pessoal ──
  notaPessoalLinha1: string;
  notaPessoalLinha2: string;
  notaPessoalAutor: string;
  notaPessoalWhisper: string;
};

export const HOMEPAGE_DEFAULTS: HomepageConfig = {
  heroImage: "",
  autoraImage: "",
  darkroomImages: [],
  filmFramesImages: [],
  heroTagline: "Arquivo lento · Coimbra",
  heroHeadlinePart1: "Onde o tempo",
  heroHeadlineItalicWord: "para",
  heroHeadlinePart2: ", e a emoção fica.",
  heroSubtitle: "Um caderno aberto de imagens — ruas, paisagens, rostos e mesas — feito devagar, com câmara e palavra. Por Luísa Rosmaninho.",
  archiveWhisper: "arquivo lento · Coimbra · MMXX —",
  coordinatesWhisper: "40°12′N · 8°25′O",
  heroVolumeLabel: "N.º 001 · Vol. I",
  heroCoordinatesLabel: "40°12'N · 8°25'W",
  heroYearLabel: "MMXXVI",
  heroScrollHint: "desce devagar ↓",
  heroCta1: "Fragmentos",
  heroCta2: "Ler diário",
  manifestoText: "Não fotografo para mostrar — fotografo para demorar. Cada imagem é uma forma educada de pedir ao mundo que fique mais um momento.",
  autoraTituloLine1: "Nunca apenas",
  autoraTituloItalic: "tirar",
  autoraTituloLine2: "fotografias.",
  autoraP1: "A fotografia tornou-se a minha forma de guardar emoções, ambientes e pequenos momentos que normalmente passam demasiado depressa.",
  autoraP2: "Procuro criar fotografias que pareçam verdadeiras. Naturais. Honestamente reais.",
  autoraWhisper: "observação contínua · quatro séries abertas",
  autoraLink: "Conhecer a autora →",
  fragmentosTituloLine1: "Quatro maneiras",
  fragmentosTituloItalic: "de olhar",
  fragmentosSubtitulo: "Urbanas, Natureza, Retratos, Iguarias. Quatro pastas abertas — nenhuma fechada.",
  fragmentosLink: "Ver Fragmentos completo →",
  citacao: "Às vezes passo dez minutos à frente de uma esquina que mais ninguém olhou duas vezes. Não procuro nada em especial. Só espero que a luz mude, que alguém passe, que alguma coisa aconteça.",
  citacaoWhisper: "observação contínua · sem destino fixo",
  citacaoFootnote: "há mais do que aquilo que os olhos encontram à primeira vista.",
  contactosTituloLine1: "O arquivo em",
  contactosTituloItalic: "tira de filme",
  contactosSubtexto: "cada frame,\numa decisão",
  salaHint: "Entra no escuro.",
  salaSubhint: "move o cursor para revelar",
  dialogoWhisper: "escreve devagar · há uma conversa possível",
  dialogoTituloAntes: "Se quiseres",
  dialogoTituloItalic: "falar",
  dialogoTituloDepois: ", escreve devagar.",
  dialogoTexto: "Não há tabelas nem pacotes. Apenas uma conversa, sobre uma imagem, um lugar, uma ideia — ou uma cópia em papel que queiras ter à parede.",
  dialogoCta: "Iniciar diálogo",
  notaPessoalLinha1: "Este sítio é o meu caderno aberto —",
  notaPessoalLinha2: "sem clientes, sem pressa, só atenção ao que insiste em ficar.",
  notaPessoalAutor: "L.R. · Coimbra",
  notaPessoalWhisper: "este sítio tem camadas. como tudo o que vale a pena.",
};

const HOMEPAGE_JSON = path.join(process.cwd(), "homepage-config.json");

export const getHomepageTexts = createServerFn({ method: "GET" }).handler(async (): Promise<HomepageConfig> => {
  const saved = await cfg<Partial<HomepageConfig>>("homepage", HOMEPAGE_JSON, {});
  return { ...HOMEPAGE_DEFAULTS, ...saved };
});

export const saveHomepageTexts = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<HomepageConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<HomepageConfig>>("homepage", HOMEPAGE_JSON, {});
    await writeConfig("homepage", { ...current, ...rest });
    return { ok: true };
  });

// ── Sobre ─────────────────────────────────────────────────────────────────────

export type SobreConfig = {
  introParagraphs: string[];
  introQuote: string;
  secaoGuardarTitulo: string;
  secaoGuardarTexto: string;
  secaoGuardarCitacao: string;
  secaoVerdadeirasTexto1: string;
  secaoVerdadeirasTexto2: string;
  secaoDetalheTexto1: string;
  secaoDetalheTexto2: string;
  percurso: { ano: string; titulo: string; texto: string }[];
  pequenasConstancias: { titulo: string; texto: string }[];
  ritmos: { quando: string; recurso: string }[];
  cartografiaVisitadas: { cidade: string; nota: string }[];
  cartografiaSonhadas: { cidade: string; nota: string }[];
  aberturaImage: string;
  comecoImage: string;
  detalheImage: string;
  intermediaImage1: string;
  intermediaImage2: string;
  aberturaCaption: string;
  comecoCaption: string;
  detalheCaption: string;
  intermediaCaption1: string;
  intermediaCaption2: string;
};

export const SOBRE_DEFAULTS: SobreConfig = {
  introParagraphs: [
    "Nem sempre sei explicar quem sou de forma direta.",
    "Gosto de observar antes de falar. De chegar um pouco mais tarde, mas chegar com atenção.",
    "Sinto devagar. Confio devagar. E foi exactamente por isso que comecei a fotografar — porque precisava de uma forma de demorar mais tempo nas coisas.",
    "Se houver um fio condutor entre tudo o que encontras aqui, talvez seja este: a crença de que as coisas mais importantes raramente se revelam à primeira vista.",
  ],
  introQuote: "Nunca consegui olhar para a fotografia como apenas tirar fotografias. Para mim, sempre foi muito mais do que isso.",
  secaoGuardarTitulo: "Guardar o que não espera.",
  secaoGuardarTexto: "A fotografia é a forma que encontrei de demorar mais tempo num momento. A luz que entra por uma janela. Um olhar para o lado. O silêncio entre duas pessoas. Coisas que passam sem avisar — e que eu precisava de guardar.",
  secaoGuardarCitacao: "Sou emocional. Sou criativa. Isso entra em tudo o que faço — sem que eu precise de decidir.",
  secaoVerdadeirasTexto1: "Não procuro o perfeito. Procuro o verdadeiro. Imagens a que se possa voltar daqui a dez anos e ainda sentir alguma coisa.",
  secaoVerdadeirasTexto2: "Antes de pegar na câmara, observo. As pessoas, a luz, o que está no ar. É aí que tudo começa — muito antes do clique.",
  secaoDetalheTexto1: "Passo tempo a pensar numa sombra. Numa cor. Numa sensação que quero que fique. A maior parte das pessoas não vai reparar. Eu reparo — e isso chega.",
  secaoDetalheTexto2: "Ao mesmo tempo, não quero que se note o esforço. O que é forçado cansa. Prefiro a imperfeição que torna cada lugar — e cada pessoa — diferente.",
  percurso: [
    { ano: "2020", titulo: "O começo", texto: "Uma câmara, Coimbra, disponibilidade para esperar. A fotografia começa como necessidade — guardar emoções, lugares, rostos." },
    { ano: "2022–23", titulo: "As séries tomam forma", texto: "Urbanas, natureza, retratos, iguarias. Quatro direcções. Cada uma ao seu ritmo, sem pressa de fechar." },
    { ano: "2024 →", titulo: "Porto entra no mapa", texto: "As viagens multiplicam-se. Azulejos, ribeira, luz de janeiro. Porto torna-se um segundo laboratório." },
  ],
  pequenasConstancias: [
    { titulo: "A câmara", texto: "A câmara não é um instrumento de captura. É uma desculpa para demorar mais tempo num sítio sem que ninguém pergunte o porquê. Isso vale muito mais do que qualquer fotografia." },
    { titulo: "Coimbra de manhã", texto: "Coimbra tem ruas que só existem de manhã cedo. Depois disso, a luz muda, as pessoas chegam, e aquela versão específica da cidade desaparece. Só volta no dia seguinte — se houver paciência para ir lá." },
    { titulo: "Livros", texto: "Há livros para começos de viagem, livros para regresso a casa, e livros para as tardes em que não acontece nada de especial. Não os confundo. Cada um sabe onde pertence." },
    { titulo: "Música", texto: "Alguns músicos têm a capacidade de fazer com que o quotidiano pareça mais lento do que é. Preciso disso mais vezes do que admito. Não gosto de os nomear — perdem qualquer coisa quando se faz isso." },
    { titulo: "Cafés", texto: "Não vou a cafés para trabalhar. Vou para observar. O trabalho é apenas um pretexto para ficar sentada tempo suficiente até que alguma coisa interessante aconteça." },
    { titulo: "Matcha e escrita", texto: "O matcha tem um sabor que obriga a parar. Não consigo bebê-lo depressa. Talvez seja essa a razão pela qual o encomendo sempre que preciso de escrever algo que ainda não sei como começa." },
    { titulo: "Cidades sonhadas", texto: "Há cidades que já visitei nas fotografias de outras pessoas: Bergen, Bruges, Verona. Já conheço algumas ruas. Ainda não fui. Mas quando for, vai parecer um regresso." },
    { titulo: "Luz de novembro", texto: "Existe uma forma específica de luz às dezasseis horas de novembro que não acontece em mais nenhum mês. Já tentei descrever várias vezes. Não consigo. Por isso fotografo." },
    { titulo: "Alecrim", texto: "Há um vaso de alecrim na janela que não me lembro de ter plantado. Cresce sem que eu precise de o chamar. Algumas coisas são assim — persistem sem atenção, aguardam sem pressa, aparecem quando menos se espera. Às vezes basta escrever o nome." },
  ],
  ritmos: [
    { quando: "Quando preciso de começar:", recurso: "café." },
    { quando: "Quando preciso de abrandar:", recurso: "matcha." },
    { quando: "Quando preciso de desaparecer um pouco:", recurso: "livros." },
    { quando: "Quando preciso de compreender:", recurso: "caminhar." },
    { quando: "Quando preciso de guardar:", recurso: "fotografar." },
    { quando: "Quando não preciso de nada:", recurso: "silêncio." },
  ],
  cartografiaVisitadas: [
    { cidade: "Coimbra.", nota: "Onde tudo começa. As ruas antigas, o Mondego, a luz de tarde que não muda. O sítio a que sempre volto." },
    { cidade: "Porto.", nota: "O azulejo, a chuva de janeiro, a Ribeira às seis da manhã quando não há ninguém. Um segundo laboratório." },
    { cidade: "Lisboa.", nota: "Luz diferente. Mais horizontal, mais directa. Ainda a aprender a vê-la." },
  ],
  cartografiaSonhadas: [
    { cidade: "Bergen.", nota: "Casas de madeira colorida, água por todo o lado, luz do norte. Já conheço algumas ruas através de fotografias." },
    { cidade: "Bruges.", nota: "Canais, reflexos, pedra antiga. Uma cidade que parece existir fora do tempo." },
    { cidade: "Verona.", nota: "Arena, ruelas, a luz de Itália que é diferente de todas as outras." },
  ],
  aberturaImage: "",
  comecoImage: "",
  detalheImage: "",
  intermediaImage1: "",
  intermediaImage2: "",
  aberturaCaption: "Rua ao entardecer",
  comecoCaption: "Farolim sobre a muralha",
  detalheCaption: "Barco ancorado",
  intermediaCaption1: "",
  intermediaCaption2: "",
};

const SOBRE_JSON = path.join(process.cwd(), "sobre-config.json");

export const getSobre = createServerFn({ method: "GET" }).handler(async (): Promise<SobreConfig> => {
  const saved = await cfg<Partial<SobreConfig>>("sobre", SOBRE_JSON, {});
  return { ...SOBRE_DEFAULTS, ...saved };
});

export const saveSobre = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<SobreConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<SobreConfig>>("sobre", SOBRE_JSON, {});
    await writeConfig("sobre", { ...current, ...rest });
    return { ok: true };
  });

// Aliases used by admin.tsx
export const getSobreTexts = getSobre;
export const saveSobreTexts = saveSobre;

// ── Neste Momento ─────────────────────────────────────────────────────────────
// Gerido por src/lib/momento-fns.ts — importa de lá directamente.
// A secção da autora (/sobre) e o admin usam getNesteMomento / saveNesteMomento
// exportados por momento-fns.ts, que mantêm o esquema canónico { aLer, aEscutar, ... }.
export type { NesteMomento } from "./momento-fns";
export { getNesteMomento, saveNesteMomento } from "./momento-fns";

// ── Visits ────────────────────────────────────────────────────────────────────

export type VisitsConfig = { count: number; lastReset: string };

const VISITS_JSON = path.join(process.cwd(), "visits-config.json");

export const getVisits = createServerFn({ method: "GET" }).handler(async (): Promise<VisitsConfig> => {
  return cfg<VisitsConfig>("visits", VISITS_JSON, { count: 0, lastReset: new Date().toISOString() });
});

export const incrementVisit = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as Record<string, never>)
  .handler(async () => {
    const current = await cfg<VisitsConfig>("visits", VISITS_JSON, { count: 0, lastReset: new Date().toISOString() });
    const updated = { ...current, count: current.count + 1 };
    await writeConfig("visits", updated);
    return updated;
  });

export const resetVisits = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const reset: VisitsConfig = { count: 0, lastReset: new Date().toISOString() };
    await writeConfig("visits", reset);
    return reset;
  });

// ── Photos config (ordering / visibility) ────────────────────────────────────

export type PhotoConfig = { id: string; hidden?: boolean; order?: number };
type PhotosConfig = PhotoConfig[];

const PHOTOS_CONFIG_JSON = path.join(process.cwd(), "photos-config.json");

export const getPhotoConfig = createServerFn({ method: "GET" }).handler(async (): Promise<PhotosConfig> => {
  return cfg<PhotosConfig>("photos_config", PHOTOS_CONFIG_JSON, []);
});

export const savePhotoConfig = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; config: PhotosConfig })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    await writeConfig("photos_config", data.config);
    return { ok: true };
  });

// ── Diário Config (aberturas + rasuras) ───────────────────────────────────────

export type DiarioConfig = {
  aberturasPool: string[];
  rasurasPorSlug: Record<string, string[]>;
};

const DIARIO_CONFIG_DEFAULTS: DiarioConfig = {
  aberturasPool: [
    "às vezes escrevo antes de saber o que quero dizer.",
    "o caderno não tem ordem — assim como os dias.",
    "algumas notas ficam. outras desaparecem como a espuma do matcha.",
    "escrevo devagar. leio mais devagar ainda.",
    "nem todas as entradas têm fotografia. nem todas as fotografias têm entrada.",
    "começo sempre com uma chávena. raramente termino antes de ela arrefecer.",
    "há dias em que o silêncio é a única coisa que vale a pena guardar.",
    "um pensamento que não cabe numa fotografia acaba aqui.",
    "o caderno tem manchas de café. assim deve ser.",
    "não sei se escrevo para mim ou para quem um dia vier aqui.",
    "às vezes a entrada mais curta é a que diz mais.",
    "guardo o que não fotografei também — às vezes é o que fica mais.",
    "o tempo demora mais quando se escreve devagar.",
    "alguns dias não têm título. ficam assim.",
  ],
  rasurasPorSlug: {
    "o-cafe-antes-de-tudo": ["o ritual antes da fotografia", "esperar antes de começar"],
    "figura-no-mondego": ["havia alguém no rio essa manhã", "não estava à espera de encontrar ninguém"],
    "telhados-com-nevoa": ["acordei e a cidade tinha mudado", "a névoa chegou durante a noite"],
    "matcha-da-manha": ["havia um verde que não esperava", "a cor dentro da chávena"],
    "retrato-na-esplanada": ["a luz mudou e eu peguei na câmara", "ela não reparou"],
    "ribeiro-e-musgo": ["encontrei água onde não esperava", "o bosque que não estava no mapa"],
    "barco-no-douro": ["o porto em fevereiro tem frio de pedra", "fui antes dos turistas"],
  },
};

const DIARIO_CONFIG_JSON = path.join(process.cwd(), "diario-config.json");

export const getDiarioConfig = createServerFn({ method: "GET" }).handler(async (): Promise<DiarioConfig> => {
  const saved = await cfg<Partial<DiarioConfig>>("diario_config", DIARIO_CONFIG_JSON, {});
  return {
    aberturasPool: saved.aberturasPool ?? DIARIO_CONFIG_DEFAULTS.aberturasPool,
    rasurasPorSlug: saved.rasurasPorSlug ?? DIARIO_CONFIG_DEFAULTS.rasurasPorSlug,
  };
});

export const saveDiarioConfig = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<DiarioConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<DiarioConfig>>("diario_config", DIARIO_CONFIG_JSON, {});
    await writeConfig("diario_config", { ...current, ...rest });
    return { ok: true };
  });

// ── Rosemary (página interior) ────────────────────────────────────────────────

export type RosemarySection = { heading: string; body: string[] };
export type RosemaryConfig = { sections: RosemarySection[] };

export const ROSEMARY_DEFAULTS: RosemaryConfig = {
  sections: [
    {
      heading: "I — O QUE FICOU POR DIZER",
      body: [
        "Encontraste isto. Isso já diz algo de ti.",
        "Há pessoas que passam pelo arquivo inteiro e não param para escutar o silêncio entre as imagens. Tu ficaste. Procuraste. Escreveste.",
        "Por isso mereces o que está aqui dentro.",
      ],
    },
    {
      heading: "II — SOBRE O RITMO",
      body: [
        "Não sou rápida. Nunca fui.",
        "Sinto devagar, como quem deixa a fotografia revelar em câmara escura — sem pressa, sem certezas, esperando que a imagem apareça quando estiver pronta.",
        "Durante muito tempo achei que isso era uma falha. Agora sei que é a única forma que conheço de fazer as coisas com verdade.",
        "O mundo apressado não sabe o que perde por não esperar.",
      ],
    },
    {
      heading: "III — SOBRE OS LUGARES QUE AINDA NÃO VI",
      body: [
        "A Irlanda existe dentro de mim em verde e chuva fina.\nA Escócia em pedra e nevoeiro que não se dissipa.\nVerona em varandas e cartas não enviadas.\nBruges em canais que reflectem uma luz que imagino dourada.",
        "Já percorri estas cidades nas fotografias de outras pessoas, nas páginas de livros que ficaram dobrados em lugares errados, nas músicas que soam a chegada.",
        "Quando for — e vou — vai parecer um regresso.",
        "Guardar um lugar dentro de mim antes de o visitar é a coisa mais estranha e mais minha que faço.",
      ],
    },
    {
      heading: "IV — SOBRE O QUE A LENTE NÃO ALCANÇA",
      body: [
        "Há uma tensão antes do clique que não cabe em nenhuma imagem.",
        "É a respiração suspensa. A decisão de ficar quieta mais um segundo. A consciência de que este momento específico — esta luz, esta sombra, este ar — nunca vai voltar exactamente assim.",
        "Fotografo porque não confio na memória. Ela romanticiza, apaga, reescreve sem avisar.",
        "A imagem não deixa. Fica onde a pus.",
      ],
    },
    {
      heading: "V — SOBRE OS LIVROS E A MÚSICA",
      body: [
        "Tom Walker canta como se soubesse de algo que eu ainda não disse em voz alta. Há artistas assim — que chegam antes das palavras.",
        "Os livros são o sítio onde me escondo quando o mundo fica barulhento demais. Guillaume Musso, Tolkien, Rowling — não são apenas histórias. São arquitecturas onde aprendi que o invisível importa, que a amizade salva, que a coragem não é a ausência do medo.",
        "Algumas noites o silêncio só é suportável com música a baixo volume e um livro que ainda não acabei.",
        "Isso é o suficiente. Mais do que o suficiente.",
      ],
    },
    {
      heading: "VI — SOBRE AQUILO QUE AINDA QUERO",
      body: [
        "Quero trabalho que faça sentido com o que sou — não apenas com o que aprendi.",
        "Quero fotografar sem justificar porquê. Quero construir algo que seja completamente meu, feito com as mãos e com a atenção e com o tempo que as coisas precisam.",
        "Imagino-me algures entre o Porto e o mar. Talvez Aveiro. Talvez um sítio que ainda não existe no meu mapa.",
        "Não sei o caminho exacto. Sei a direcção.",
      ],
    },
    {
      heading: "VII — PARA QUEM CHEGOU ATÉ AQUI",
      body: [
        "Este é o arquivo dentro do arquivo.",
        "Se chegaste aqui é porque és do género de pessoas que lê até ao fim. Que fica quando os outros já foram. Que ouve o silêncio depois da música parar.",
        "Obrigada por isso.",
        "Cuida-te.",
      ],
    },
  ],
};

const ROSEMARY_JSON = path.join(process.cwd(), "rosemary-config.json");

export const getRosemary = createServerFn({ method: "GET" }).handler(async (): Promise<RosemaryConfig> => {
  const saved = await cfg<Partial<RosemaryConfig>>("rosemary", ROSEMARY_JSON, {});
  return { sections: saved.sections ?? ROSEMARY_DEFAULTS.sections };
});

export const saveRosemary = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string } & Partial<RosemaryConfig>)
  .handler(async ({ data }) => {
    const { password, ...rest } = data;
    checkPassword(password);
    const current = await cfg<Partial<RosemaryConfig>>("rosemary", ROSEMARY_JSON, {});
    await writeConfig("rosemary", { ...current, ...rest });
    return { ok: true };
  });

// ── Git Info & Push ───────────────────────────────────────────────────────────

export type GitCommitInfo = { hash: string; message: string; date: string };
export type GitInfo = {
  branch: string;
  remote: string;
  lastCommits: GitCommitInfo[];
  dirty: boolean;
  dirtyCount: number;
};

export const getGitInfo = createServerFn({ method: "GET" }).handler(async (): Promise<GitInfo> => {
  // Try git CLI first (works in dev / Replit workspace).
  try {
    const { spawnSync } = await import("child_process");
    const opts = { cwd: process.cwd(), stdio: "pipe" as const };
    const read = (cmd: string, args: string[]): string =>
      (spawnSync(cmd, args, opts).stdout?.toString() ?? "").trim();
    const branch = read("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
    if (!branch) throw new Error("not a git repo");
    const remote = read("git", ["remote", "get-url", "origin"]);
    const logRaw = read("git", ["log", "--format=%H\x1f%s\x1f%cr", "-5"]);
    const statusRaw = read("git", ["status", "--porcelain"]);
    const lastCommits: GitCommitInfo[] = logRaw
      .split("\n").filter(Boolean)
      .map((line) => {
        const [hash = "", message = "", date = ""] = line.split("\x1f");
        return { hash: hash.slice(0, 7), message, date };
      });
    const dirtyLines = statusRaw.split("\n").filter(Boolean);
    return { branch, remote, lastCommits, dirty: dirtyLines.length > 0, dirtyCount: dirtyLines.length };
  } catch { /* git not available — fall through to GitHub API */ }

  // Production autoscale: no .git directory. Use the GitHub API.
  try {
    const { owner, repo, branch } = parseRepoUrl();
    const token = process.env.GITHUB_TOKEN ?? "";
    const ghGet = async (path: string) => {
      const r = await fetch(`https://api.github.com/repos/${owner}/${repo}${path}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      });
      if (!r.ok) throw new Error(`GitHub API ${path}: ${r.status}`);
      return r.json();
    };
    const commits = await ghGet(`/commits?sha=${branch}&per_page=5`);
    const lastCommits: GitCommitInfo[] = (commits as { sha: string; commit: { message: string; author: { date: string } } }[]).map((c) => ({
      hash: c.sha.slice(0, 7),
      message: c.commit.message.split("\n")[0].slice(0, 72),
      date: new Date(c.commit.author.date).toLocaleDateString("pt-PT"),
    }));
    const repoUrl = process.env.REPO_URL ?? `https://github.com/${owner}/${repo}`;
    return { branch, remote: repoUrl, lastCommits, dirty: false, dirtyCount: 0 };
  } catch {
    return { branch: "—", remote: process.env.REPO_URL ?? "—", lastCommits: [], dirty: false, dirtyCount: 0 };
  }
});

// ── helpers shared by getGitInfo + gitCommitAndPush ──────────────────────────

function parseRepoUrl(): { owner: string; repo: string; branch: string } {
  const raw = process.env.REPO_URL?.trim() ?? "";
  const m = raw.match(/github\.com[/:]([^/]+)\/([^/.]+)/);
  if (!m) throw new Error(
    "REPO_URL inválido ou não configurado. " +
    "Define REPO_URL=https://github.com/owner/repo nas variáveis de ambiente."
  );
  return { owner: m[1], repo: m[2].replace(/\.git$/, ""), branch: "main" };
}

export const gitCommitAndPush = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; message?: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const msg = data.message?.trim()
      || `Atualização de conteúdo — ${new Date().toLocaleDateString("pt-PT")}`;

    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error("GITHUB_TOKEN não está configurado em Secrets.");

    const { owner, repo } = parseRepoUrl();

    // GitHub API wrapper
    const gh = async (method: string, path: string, body?: unknown) => {
      const r = await fetch(`https://api.github.com/repos/${owner}/${repo}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await r.text();
      if (!r.ok) throw new Error(`GitHub API ${method} ${path} → ${r.status}: ${text.slice(0, 300)}`);
      return JSON.parse(text);
    };

    // Flush DB → JSON files on disk.
    await syncDbToJson();

    // Discover the default branch dynamically.
    const repoMeta = await gh("GET", "");
    const branch: string = repoMeta.default_branch ?? "main";

    // Get the current HEAD commit + base tree.
    const refData = await gh("GET", `/git/refs/heads/${branch}`);
    const headSha: string = refData.object.sha;
    const commitMeta = await gh("GET", `/git/commits/${headSha}`);
    const baseTreeSha: string = commitMeta.tree.sha;

    // Create blobs for every JSON config file that exists on disk.
    const { readFileSync, readdirSync } = await import("fs");
    const { join } = await import("path");
    const cwd = process.cwd();
    const filenames = getConfigFilenames();

    const treeItems: { path: string; mode: string; type: string; sha: string }[] = [];
    for (const filename of filenames) {
      let content: string;
      try { content = readFileSync(join(cwd, filename), "utf-8"); }
      catch { continue; } // file doesn't exist yet, skip
      const blob = await gh("POST", "/git/blobs", {
        content: Buffer.from(content).toString("base64"),
        encoding: "base64",
      });
      treeItems.push({ path: filename, mode: "100644", type: "blob", sha: blob.sha });
    }

    // Also publish uploaded image binaries so the /uploads/... URLs referenced
    // by the config actually exist in the repo. Append-only: base_tree preserves
    // everything else, and re-sending an unchanged file yields the same blob sha
    // (no diff), so this is safe to run on every publish.
    try {
      const uploadsRel = "public/uploads";
      for (const ent of readdirSync(join(cwd, uploadsRel), { withFileTypes: true })) {
        if (!ent.isFile() || ent.name.startsWith(".")) continue;
        const bin = readFileSync(join(cwd, uploadsRel, ent.name));
        const blob = await gh("POST", "/git/blobs", {
          content: bin.toString("base64"),
          encoding: "base64",
        });
        treeItems.push({ path: `${uploadsRel}/${ent.name}`, mode: "100644", type: "blob", sha: blob.sha });
      }
    } catch { /* uploads dir may not exist yet — nothing to publish */ }

    if (treeItems.length === 0) {
      return { ok: true, message: "Nada para publicar.", commitHash: headSha.slice(0, 7), commitMessage: msg };
    }

    // Build new tree, commit, and fast-forward the branch ref.
    const newTree = await gh("POST", "/git/trees", { base_tree: baseTreeSha, tree: treeItems });
    const newCommit = await gh("POST", "/git/commits", { message: msg, tree: newTree.sha, parents: [headSha] });
    await gh("PATCH", `/git/refs/heads/${branch}`, { sha: newCommit.sha, force: false });

    return {
      ok: true,
      message: "Publicado no GitHub com sucesso.",
      commitHash: (newCommit.sha as string).slice(0, 7),
      commitMessage: msg,
    };
  });
