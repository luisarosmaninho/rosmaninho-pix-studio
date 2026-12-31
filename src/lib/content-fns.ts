import { createServerFn } from "@tanstack/react-start";
import fs from "fs";
import path from "path";
import { readConfig, writeConfig, syncDbToJson, getConfigFilenames, saveImageToDb, readImageFromDb, hasDb } from "./db";
import { MAX_IMAGE_SIZE_BYTES } from "./upload-limits";
import { checkAdminPassword as checkPassword, requireAdmin } from "./admin-auth";
import { PHOTO_LOCATIONS } from "./photo-locations.server";
import { planPublishImages } from "./publish-images.server";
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

// ── Validações (admin sem medo) ─────────────────────────────────────────────
// O servidor confirma sempre: um campo em falta ou um endereço estranho
// nunca entra guardado em silêncio. As mensagens dizem o que corrigir,
// sem culpar quem escreve — e o texto dela fica onde está.

const CATEGORY_SLUGS = ["urbanas", "natureza", "retratos", "iguarias"];

function textoObrigatorio(valor: unknown, nome: string, max = 20000): string {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) throw new Error(`Falta ${nome}. Preenche esse campo e guarda outra vez — o resto continua aí.`);
  if (v.length > max) throw new Error(`${nome[0].toUpperCase()}${nome.slice(1)} ficou demasiado longo. Encurta um pouco e guarda outra vez.`);
  return v;
}

function textoOpcional(valor: unknown, max = 20000): string {
  const v = typeof valor === "string" ? valor : "";
  if (v.length > max) throw new Error("Um dos textos ficou demasiado longo. Encurta um pouco e guarda outra vez.");
  return v;
}

/** Endereço de imagem seguro: carregada aqui (/media, /uploads) ou https. */
function imagemValida(valor: unknown, obrigatoria = true): string {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!v) {
    if (obrigatoria) throw new Error("Falta a fotografia. Carrega a imagem e guarda outra vez — o texto continua aí.");
    return "";
  }
  if (/^(\/media\/|\/uploads\/|\/img\/|https:\/\/)/.test(v) && !/[\s"'<>]/.test(v)) return v;
  throw new Error("Esse endereço de imagem não me parece seguro. Carrega a fotografia pelo botão, por favor.");
}

function slugValido(valor: unknown): string {
  const v = typeof valor === "string" ? valor.trim() : "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || v.length > 80)
    throw new Error("O endereço da entrada só pode ter letras minúsculas, números e hífenes. Ajusta-o e guarda outra vez.");
  return v;
}

function dataValida(valor: unknown): string {
  const v = typeof valor === "string" ? valor.trim() : "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  if (!d || d.getUTCFullYear() !== +m![1] || d.getUTCMonth() !== +m![2] - 1 || d.getUTCDate() !== +m![3])
    throw new Error("Essa data não existe no calendário. Confirma o dia, o mês e o ano, por favor.");
  return v;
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

export type PhotoMetaOverride = { title: string; description: string; conditions: string; date: string; location: string; src?: string };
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

/**
 * Fotografias para o VISITANTE: título, descrição e condições.
 * Local e data nunca saem daqui — o local é só interno (admin) e a
 * data da fotografia não se mostra.
 */
export const getPhotosWithMeta = createServerFn({ method: "GET" }).handler(async (): Promise<Photo[]> => {
  const overrides = await cfg<PhotosMetaConfig>("photos_meta", PHOTOS_META_JSON, {});
  const staticWithMeta = staticPhotos.map((photo) => {
    const ov = overrides[photo.id];
    if (!ov) return photo;
    return {
      ...photo,
      ...(ov.src ? { src: ov.src } : {}),
      title: ov.title ?? photo.title,
      meta: {
        description: ov.description ?? photo.meta.description,
        ...(ov.conditions ? { conditions: ov.conditions } : photo.meta.conditions ? { conditions: photo.meta.conditions } : {}),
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
    },
  }));
  return [...staticWithMeta, ...newPhotos];
});

/** Fotografia tal como o admin a vê: com local e data internos. */
export type AdminPhoto = Photo & { originalSrc?: string; meta: Photo["meta"] & { date: string; location: string } };

/**
 * Fotografias completas, só para o admin autenticado (sessão ou
 * palavra-passe). É aqui — e só aqui — que o local interno aparece.
 */
export const getAdminPhotos = createServerFn({ method: "GET" }).handler(async (): Promise<AdminPhoto[]> => {
  requireAdmin();
  const overrides = await cfg<PhotosMetaConfig>("photos_meta", PHOTOS_META_JSON, {});
  const staticWithMeta: AdminPhoto[] = staticPhotos.map((photo) => {
    const ov = overrides[photo.id];
    return {
      ...photo,
      ...(ov?.src ? { src: ov.src, originalSrc: photo.src } : {}),
      title: ov?.title ?? photo.title,
      meta: {
        description: ov?.description ?? photo.meta.description,
        conditions: ov?.conditions ?? photo.meta.conditions,
        date: ov?.date ?? "",
        location: ov?.location ?? PHOTO_LOCATIONS[photo.id] ?? "",
      },
    };
  });
  const newPhotos: AdminPhoto[] = (await readNewPhotos()).map((np) => ({
    id: np.id,
    src: np.src,
    title: np.title,
    category: np.category as Photo["category"],
    orientation: (np.orientation ?? "landscape") as Photo["orientation"],
    meta: {
      description: np.description,
      conditions: np.conditions || undefined,
      date: np.date ?? "",
      location: np.location ?? "",
    },
  }));
  return [...staticWithMeta, ...newPhotos];
});

/** Fotos novas sem local/data — o visitante nunca recebe esses campos. */
export const getNewPhotos = createServerFn({ method: "GET" }).handler(
  async (): Promise<Omit<NewPhotoEntry, "location" | "date">[]> => {
    return (await readNewPhotos()).map(({ location: _location, date: _date, ...rest }) => rest);
  }
);

export const savePhotoMeta = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; photoId: string; title: string; description: string; conditions: string; date: string; location: string; src?: string })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const title = textoObrigatorio(data.title, "o título da fotografia", 300);
    const description = textoOpcional(data.description, 2000);
    const conditions = textoOpcional(data.conditions, 300);
    const date = textoOpcional(data.date, 100);
    const location = textoOpcional(data.location, 300);
    const src = data.src === undefined ? undefined : imagemValida(data.src, false);
    const staticIds = new Set(staticPhotos.map((p) => p.id));
    if (staticIds.has(data.photoId)) {
      const overrides = await cfg<PhotosMetaConfig>("photos_meta", PHOTOS_META_JSON, {});
      overrides[data.photoId] = { title, description, conditions, date, location, ...(src ? { src } : {}) };
      await writeConfig("photos_meta", overrides);
    } else {
      const newPhotos = await readNewPhotos();
      const idx = newPhotos.findIndex((p) => p.id === data.photoId);
      if (idx === -1) throw new Error("Não encontrei essa fotografia. Atualiza a página e tenta outra vez — nada foi apagado.");
      if (idx !== -1) {
        newPhotos[idx] = { ...newPhotos[idx], title, description, conditions, date, location, ...(src ? { src } : {}) };
        await writeConfig("new_photos", newPhotos);
      }
    }
    return { ok: true };
  });

export const addNewPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; photo: NewPhotoEntry })
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const photo: NewPhotoEntry = {
      id: slugValido(data.photo?.id),
      src: imagemValida(data.photo?.src),
      title: textoObrigatorio(data.photo?.title, "o título da fotografia", 300),
      category: CATEGORY_SLUGS.includes(data.photo?.category) ? data.photo.category : (() => { throw new Error("Escolhe a série da fotografia, por favor."); })(),
      orientation: ["portrait", "landscape", "square"].includes(data.photo?.orientation) ? data.photo.orientation : "landscape",
      description: textoOpcional(data.photo?.description, 2000),
      conditions: textoOpcional(data.photo?.conditions, 300),
      date: textoOpcional(data.photo?.date, 100),
      location: textoOpcional(data.photo?.location, 300),
    };
    const existing = await readNewPhotos();
    if (existing.find((p) => p.id === photo.id) || staticPhotos.some((p) => p.id === photo.id))
      throw new Error("Já existe uma fotografia com esse nome interno. Tenta outra vez — nada foi apagado.");
    existing.push(photo);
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

export type JournalEntryEditable = Pick<JournalEntry, "slug" | "date" | "location" | "title" | "excerpt" | "body" | "photoTitle" | "photoSrc" | "relatedCategory">;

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
    if (data.data.title !== undefined) data.data.title = textoObrigatorio(data.data.title, "o título da entrada", 300);
    if (data.data.date !== undefined) data.data.date = dataValida(data.data.date);
    if (data.data.body !== undefined) {
      if (!Array.isArray(data.data.body) || !data.data.body.some((t) => typeof t === "string" && t.trim()))
        throw new Error("Falta o texto da entrada. Escreve um pouco e guarda outra vez.");
      data.data.body = data.data.body.map((t) => textoOpcional(t, 50000)).filter((t) => t.trim());
    }
    if (data.data.photoSrc !== undefined) data.data.photoSrc = imagemValida(data.data.photoSrc, false);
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
    const entry: JournalEntry = {
      slug: slugValido(data.entry?.slug),
      date: dataValida(data.entry?.date),
      ...(textoOpcional(data.entry?.location, 300).trim() ? { location: textoOpcional(data.entry?.location, 300).trim() } : {}),
      title: textoObrigatorio(data.entry?.title, "o título da entrada", 300),
      excerpt: textoOpcional(data.entry?.excerpt, 1000),
      body: Array.isArray(data.entry?.body) ? data.entry.body.map((t) => textoOpcional(t, 50000)).filter((t) => t.trim()) : [],
      photoSrc: imagemValida(data.entry?.photoSrc, false),
      photoTitle: textoOpcional(data.entry?.photoTitle, 300),
      relatedCategory: (CATEGORY_SLUGS.includes(data.entry?.relatedCategory) ? data.entry.relatedCategory : "urbanas") as JournalEntry["relatedCategory"],
    };
    if (!entry.body.length) throw new Error("Falta o texto da entrada. Escreve um pouco e guarda outra vez.");
    const config = await readJournalConfig();
    if (config.newEntries.some((e) => e.slug === entry.slug) || STATIC_SLUGS.has(entry.slug))
      throw new Error("Já tenho uma entrada com esse endereço. Muda uma palavra do título e tenta outra vez — o texto continua aí.");
    config.newEntries.push(entry);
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
    if (!Array.isArray(data.notas)) throw new Error("Não consegui ler as notas. Atualiza a página e tenta outra vez.");
    const vazias = data.notas.filter((n) => !n || typeof n.text !== "string" || !n.text.trim()).length;
    if (vazias) throw new Error(`Há ${vazias} ${vazias === 1 ? "nota vazia" : "notas vazias"}. Escreve nelas ou apaga-as antes de guardar.`);
    data.notas.forEach((n) => textoOpcional(n.text, 5000));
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
  introText: "Não há tabelas nem pacotes. Não há respostas automáticas. Há uma conversa possível — sobre uma imagem, um lugar, um momento ou uma impressão que queiras ter à parede.",
  responseNote: "Leio tudo eu mesma e respondo por email.",
  notasPool: [
    "Respondo melhor à tarde. De manhã o silêncio ainda não acabou.",
    "Leio cada mensagem duas vezes antes de responder.",
    "As melhores conversas começaram com muito pouco.",
    "Prefiro uma mensagem longa a uma curta — mas aceito as duas.",
  ],
  email: "ola@rosmaninhofotografia.pt",
  instagram: "@luisarosmanih",
  sidebarQuote: "Escreve como falarias à mesa: sem rodeios.",
  footerLine1: "não é só para contacto. é também para quem sabe o que procura.",
  footerLine2: "se souberes o nome certo, o arquivo abre-se.",
  footerLine3: "escrever aqui não é a única forma de entrar.",
  confirmTitle: "Recebido.",
  confirmText: "Está guardado — li com atenção. Volto a ti em breve, por email.",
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
  headerTagline: "séries abertas · Coimbra",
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
  heroTagline: "ARQUIVO DE INSTANTES",
  heroHeadlinePart1: "O mundo por",
  heroHeadlineItalicWord: "dentro",
  heroHeadlinePart2: " da lente.",
  heroSubtitle: "Guardar o que o tempo leva, um instante de cada vez. Por Luísa Rosmaninho.",
  archiveWhisper: "Coimbra, a pé —",
  coordinatesWhisper: "40°12′N · 8°25′O",
  heroVolumeLabel: "N.º 001 · Vol. I",
  heroCoordinatesLabel: "40°12′N · 8°25′O",
  heroYearLabel: "",
  heroScrollHint: "desce devagar ↓",
  heroCta1: "Fragmentos",
  heroCta2: "Ler diário",
  manifestoText: "Passo pelas mesmas ruas todos os dias e nunca as encontro iguais. Fotografo o que muda sem fazer barulho: a luz a chegar antes das pessoas, as cadeiras ainda encostadas, o que fica depois de toda a gente passar.",
  autoraTituloLine1: "Nunca apenas",
  autoraTituloItalic: "tirar",
  autoraTituloLine2: "fotografias.",
  autoraP1: "Não sei explicar-me de forma direta. Escolho observar antes de falar. Chegar com a atenção inteira.",
  autoraP2: "Não procuro o perfeito. Procuro o verdadeiro — imagens a que voltar daqui a dez anos e ainda sentir alguma coisa.",
  autoraWhisper: "Coimbra · a pé, com a câmara",
  autoraLink: "Conhecer a autora →",
  fragmentosTituloLine1: "Quatro maneiras",
  fragmentosTituloItalic: "de olhar",
  fragmentosSubtitulo: "Quatro pastas abertas — nenhuma fechada.",
  fragmentosLink: "Ver os Fragmentos →",
  citacao: "Às vezes passo dez minutos à frente de uma esquina que mais ninguém olhou duas vezes. Não procuro nada em especial. Só espero que a luz mude, que alguém passe, que alguma coisa aconteça.",
  citacaoWhisper: "observação contínua · sem destino fixo",
  citacaoFootnote: "há mais do que aquilo que os olhos encontram à primeira vista.",
  contactosTituloLine1: "Em",
  contactosTituloItalic: "tira de filme",
  contactosSubtexto: "cada frame,\numa decisão",
  salaHint: "Entra no escuro.",
  salaSubhint: "move o cursor para revelar",
  dialogoWhisper: "respondo eu, por email",
  dialogoTituloAntes: "Se quiseres",
  dialogoTituloItalic: "falar",
  dialogoTituloDepois: "escreve devagar.",
  dialogoTexto: "Uma imagem que te ficou, um lugar que reconheces, uma cópia para a parede — escreve-me e conversamos.",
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
    "Fotografar foi a forma que encontrei de me demorar no que sinto e no que confio.",
    "Seguem-se fragmentos desse olhar — o resto fica para quem continuar a descer.",
  ],
  introQuote: "Ando muito a pé e levo sempre a câmara comigo. O resto aprendi a olhar.",
  secaoGuardarTitulo: "Guardar o que não espera.",
  secaoGuardarTexto: "A luz que entra por uma janela. Um olhar para o lado. O silêncio entre duas pessoas. Coisas que passam sem avisar — e que eu não queria perder.",
  secaoGuardarCitacao: "Sou emocional. Sou criativa. Isso entra em tudo o que faço — sem que eu precise de decidir.",
  secaoVerdadeirasTexto1: "Volto às imagens antigas para ver o que mudou em mim, não só nelas. Algumas aguentam; outras ensinam-me a olhar outra vez.",
  secaoVerdadeirasTexto2: "É nesse regresso que percebo o que ficou e o que já não me diz nada.",
  secaoDetalheTexto1: "Passo tempo a pensar numa sombra. Numa cor. Numa sensação que quero que fique.",
  secaoDetalheTexto2: "Não quero que se note o esforço. O que é forçado cansa. Prefiro a imperfeição que torna cada lugar — e cada pessoa — diferente.",
  percurso: [
    { ano: "", titulo: "O começo.", texto: "Uma câmara, Coimbra, disponibilidade para esperar. Começa como necessidade: não perder emoções, lugares, rostos." },
    { ano: "", titulo: "As séries tomam forma.", texto: "Urbanas, natureza, retratos, iguarias. Quatro direções que foram crescendo comigo." },
    { ano: "", titulo: "O Porto entra no mapa.", texto: "Azulejos, ribeira, luz fria. O Porto torna-se um segundo laboratório." },
  ],
  pequenasConstancias: [
    { titulo: "A câmara", texto: "A câmara não é um instrumento de captura. É uma desculpa para ficar num sítio sem que ninguém pergunte o porquê. Vale mais do que qualquer fotografia." },
    { titulo: "Coimbra de manhã", texto: "Coimbra tem ruas que só existem de manhã cedo. Depois, a luz muda e aquela versão da cidade desaparece. Só volta no dia seguinte." },
    { titulo: "Livros", texto: "Há livros para começos de viagem, para regresso a casa e para tardes em que não acontece nada. Cada um sabe onde pertence." },
    { titulo: "Matcha e escrita", texto: "O matcha obriga a parar. Não consigo bebê-lo depressa. É o que encomendo para escrever o que ainda não sei como começa." },
    { titulo: "Luz de novembro", texto: "Há uma luz às dezasseis horas de novembro que não acontece em mais nenhum mês. Já tentei descrevê-la várias vezes. Não consigo. Por isso fotografo." },
    { titulo: "Alecrim", texto: "Há um vaso de alecrim na janela que não me lembro de ter plantado, e cresce sem eu o chamar. Algumas coisas persistem sem atenção e aparecem quando menos se espera. Às vezes basta escrever o nome." },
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
    { cidade: "Coimbra.", nota: "As ruas antigas, o Mondego e a luz de tarde sobre a colina." },
    { cidade: "Porto.", nota: "O azulejo, a chuva de janeiro, a Ribeira às seis da manhã." },
    { cidade: "Lisboa.", nota: "Luz diferente. Mais horizontal, mais direta. Ainda a aprender a vê-la." },
  ],
  cartografiaSonhadas: [
    { cidade: "Bergen.", nota: "Casas de madeira colorida, água por todo o lado, luz do norte." },
    { cidade: "Bruges.", nota: "Canais, reflexos, pedra antiga. Uma cidade que parece existir fora do tempo." },
    { cidade: "Verona.", nota: "Arena, ruelas, a luz de Itália, diferente de todas as outras." },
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
// Gerido por src/lib/momento-fns.ts — importa de lá diretamente.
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
    "alguns dias não têm título. ficam assim.",
  ],
  rasurasPorSlug: {
    "o-cafe-antes-de-tudo": ["o ritual antes da fotografia", "esperar antes de começar"],
    "figura-no-rio": ["havia alguém no rio essa manhã", "não estava à espera de encontrar ninguém"],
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
        "A Irlanda existe dentro de mim em verde e chuva fina.\nA Escócia em pedra e nevoeiro que não se dissipa.\nVerona em varandas e cartas não enviadas.\nBruges em canais que refletem uma luz que imagino dourada.",
        "Já percorri estas cidades nas fotografias de outras pessoas, nas páginas de livros que ficaram dobrados em lugares errados, nas músicas que soam a chegada.",
        "Quando for — e vou — vai parecer um regresso.",
        "Guardar um lugar dentro de mim antes de o visitar é a coisa mais estranha e mais minha que faço.",
      ],
    },
    {
      heading: "IV — SOBRE O QUE A LENTE NÃO ALCANÇA",
      body: [
        "Há uma tensão antes do clique que não cabe em nenhuma imagem.",
        "É a respiração suspensa. A decisão de ficar quieta mais um segundo. A consciência de que este momento específico — esta luz, esta sombra, este ar — nunca vai voltar exatamente assim.",
        "Fotografo porque não confio na memória. Ela romantiza, apaga, reescreve sem avisar.",
        "A imagem não deixa. Fica onde a pus.",
      ],
    },
    {
      heading: "V — SOBRE OS LIVROS E A MÚSICA",
      body: [
        "Tom Walker canta como se soubesse de algo que eu ainda não disse em voz alta. Há artistas assim — que chegam antes das palavras.",
        "Os livros são o sítio onde me escondo quando o mundo fica barulhento demais. Guillaume Musso, Tolkien, Rowling — não são apenas histórias. São arquiteturas onde aprendi que o invisível importa, que a amizade salva, que a coragem não é a ausência do medo.",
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
        "Não sei o caminho exato. Sei a direção.",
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


// ── Cópia de segurança do conteúdo ──────────────────────────────────────────
// Descarregar uma cópia completa (todas as secções editáveis + referências
// às fotografias carregadas) e repô-la. Repor só escreve as secções que
// vêm na cópia — nunca apaga o que lá não estiver.

const BACKUP_SECTIONS: { key: string; file: string; label: string }[] = [
  { key: "homepage", file: "homepage-config.json", label: "Página inicial" },
  { key: "momento", file: "momento-config.json", label: "Neste momento" },
  { key: "sobre", file: "sobre-config.json", label: "Autora" },
  { key: "contacto", file: "contacto-config.json", label: "Contacto" },
  { key: "portfolio_page", file: "portfolio-page-config.json", label: "Portefólio" },
  { key: "categories", file: "categories-config.json", label: "Séries" },
  { key: "journal", file: "journal-config.json", label: "Caderno de Matcha" },
  { key: "diario_config", file: "diario-config.json", label: "Caderno — introdução" },
  { key: "notas", file: "notas-config.json", label: "Notas de campo" },
  { key: "notas_page", file: "notas-page-config.json", label: "Notas — página" },
  { key: "photos_meta", file: "photos-meta-config.json", label: "Fotografias — títulos e descrições" },
  { key: "new_photos", file: "new-photos-config.json", label: "Fotografias novas" },
  { key: "photo_config", file: "photos-config.json", label: "Ordem e visibilidade" },
  { key: "rosemary", file: "rosemary-config.json", label: "Página interior" },
  { key: "chrome", file: "chrome-config.json", label: "Menu e rodapé" },
  { key: "visits", file: "visits-config.json", label: "Visitas" },
];

export type ContentBackup = {
  formato: "rosmaninho-fotografia-copia";
  versao: 1;
  exportadoEm: string;
  secoes: Record<string, unknown>;
  fotografiasCarregadas: string[];
};

function recolherReferencias(valor: unknown, acc: Set<string>): void {
  if (typeof valor === "string") {
    if (/^\/(media|uploads)\//.test(valor)) acc.add(valor);
  } else if (Array.isArray(valor)) valor.forEach((v) => recolherReferencias(v, acc));
  else if (valor && typeof valor === "object") Object.values(valor).forEach((v) => recolherReferencias(v, acc));
}

export const exportContentBackup = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string })
  .handler(async ({ data }): Promise<{ json: string; secoes: number; fotografias: number }> => {
    checkPassword(data.password);
    const secoes: Record<string, unknown> = {};
    for (const sec of BACKUP_SECTIONS) {
      let valor = await readConfig<unknown>(sec.key, null);
      if (valor === null) {
        try { valor = JSON.parse(fs.readFileSync(path.join(process.cwd(), sec.file), "utf-8")); }
        catch {
          // Secções sem ficheiro ainda: a cópia leva o que o site mostra.
          if (sec.key === "notas") valor = staticNotas;
          else if (sec.key === "chrome") valor = CHROME_DEFAULTS;
          else if (sec.key === "new_photos") valor = [];
          else continue;
        }
      }
      secoes[sec.file] = valor;
    }
    const refs = new Set<string>();
    recolherReferencias(secoes, refs);
    const copia: ContentBackup = {
      formato: "rosmaninho-fotografia-copia",
      versao: 1,
      exportadoEm: new Date().toISOString(),
      secoes,
      fotografiasCarregadas: [...refs].sort(),
    };
    return { json: JSON.stringify(copia, null, 2), secoes: Object.keys(secoes).length, fotografias: refs.size };
  });

export const restoreContentBackup = createServerFn({ method: "POST" })
  .validator((d: unknown) => d as { password: string; json: string })
  .handler(async ({ data }): Promise<{ ok: true; repostas: string[] }> => {
    checkPassword(data.password);
    let copia: Partial<ContentBackup> | null = null;
    try { copia = JSON.parse(data.json) as Partial<ContentBackup>; } catch { /* tratado abaixo */ }
    if (!copia || copia.formato !== "rosmaninho-fotografia-copia" || typeof copia.secoes !== "object" || copia.secoes === null)
      throw new Error("Este ficheiro não é uma cópia de segurança do meu arquivo. Nada foi alterado.");
    if (data.json.length > 10 * 1024 * 1024)
      throw new Error("Esta cópia é demasiado grande para ser minha. Nada foi alterado.");
    const conhecidas = new Map(BACKUP_SECTIONS.map((s) => [s.file, s]));
    const entradas = Object.entries(copia.secoes as Record<string, unknown>);
    const desconhecidas = entradas.map(([f]) => f).filter((f) => !conhecidas.has(f));
    if (desconhecidas.length)
      throw new Error("Esta cópia traz secções que não reconheço. Nada foi alterado, por segurança.");
    if (!entradas.length) throw new Error("Esta cópia está vazia. Nada foi alterado.");
    // Validar tudo antes de escrever seja o que for.
    for (const [file, valor] of entradas) {
      const sec = conhecidas.get(file)!;
      const esperaLista = sec.key === "notas" || sec.key === "new_photos";
      if (valor === null || typeof valor !== "object" || esperaLista !== Array.isArray(valor))
        throw new Error(`A secção «${sec.label}» da cópia não está legível. Nada foi alterado.`);
    }
    const repostas: string[] = [];
    for (const [file, valor] of entradas) {
      const sec = conhecidas.get(file)!;
      await writeConfig(sec.key, valor);
      // Aliases da mesma secção (momento/neste_momento, photo_config/photos_config)
      if (sec.key === "momento") await writeConfig("neste_momento", valor);
      if (sec.key === "photo_config") await writeConfig("photos_config", valor);
      repostas.push(sec.label);
    }
    return { ok: true, repostas };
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
  requireAdmin();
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

    // Fotografias novas (BD, /media/…) também vão no commit, em
    // public/uploads/, e os JSON do commit apontam para lá — um deploy
    // novo a partir do GitHub serve-as sem a BD antiga. Só as
    // referenciadas; se faltar alguma, isto lança erro e nada publica.
    const rawContents = new Map<string, string>();
    for (const filename of filenames) {
      try { rawContents.set(filename, readFileSync(join(cwd, filename), "utf-8")); }
      catch { /* file doesn't exist yet, skip */ }
    }
    const planned = await planPublishImages(rawContents, readImageFromDb);

    const treeItems: { path: string; mode: string; type: string; sha: string }[] = [];
    const treePaths = new Set<string>();
    const addBlob = async (path: string, data: Buffer) => {
      if (treePaths.has(path)) return;
      treePaths.add(path);
      const blob = await gh("POST", "/git/blobs", {
        content: data.toString("base64"),
        encoding: "base64",
      });
      treeItems.push({ path, mode: "100644", type: "blob", sha: blob.sha });
    };
    for (const [filename, content] of planned.contents) {
      await addBlob(filename, Buffer.from(content));
    }
    for (const file of planned.files) {
      await addBlob(file.path, file.data);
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
        await addBlob(`${uploadsRel}/${ent.name}`, bin);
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
      message: planned.files.length > 0
        ? `Publicado no GitHub com sucesso, com ${planned.files.length} ${planned.files.length === 1 ? "fotografia nova" : "fotografias novas"}.`
        : "Publicado no GitHub com sucesso.",
      commitHash: (newCommit.sha as string).slice(0, 7),
      commitMessage: msg,
    };
  });
