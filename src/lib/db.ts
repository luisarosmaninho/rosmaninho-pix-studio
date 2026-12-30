import pg from "pg";
import fs from "fs";
import path from "path";

const { Pool } = pg;

// ── JSON file registry ────────────────────────────────────────────────────────
// Every DB key maps to a JSON config file on disk.
//
// Data precedence policy: the DATABASE is the single source of truth once
// a deployment is running.  JSON files serve two purposes only:
//   1. Bootstrap: seed a brand-new (empty) DB on a fresh deployment.
//   2. Backup/portability: writeConfig() mirrors every admin save to the
//      corresponding JSON file AND commits it to the repository via the
//      admin "Push" button, so a future fresh deployment starts with the
//      latest content rather than the original shipped defaults.
//
// JSON files NEVER overwrite existing DB rows (ON CONFLICT DO NOTHING).
// This ensures admin changes survive server restarts and re-deploys.

const KEY_TO_JSON: Record<string, string> = {
  categories:      "categories-config.json",
  photos_meta:     "photos-meta-config.json",
  new_photos:      "new-photos-config.json",
  journal:         "journal-config.json",
  notas:           "notas-config.json",
  contacto:        "contacto-config.json",
  portfolio_page:  "portfolio-page-config.json",
  notas_page:      "notas-page-config.json",
  homepage:        "homepage-config.json",
  sobre:           "sobre-config.json",
  momento:         "momento-config.json",
  neste_momento:   "momento-config.json",  // alias — same file as momento
  visits:          "visits-config.json",
  visit_counts:    "visits-config.json",   // used by visits-fns.ts
  photos_config:   "photos-config.json",
  photo_config:    "photos-config.json",   // used by photo-config-fns.ts
  diario_config:   "diario-config.json",
  rosemary:        "rosemary-config.json",
  chrome:          "chrome-config.json",
};

function jsonFilePath(key: string): string | null {
  const filename = KEY_TO_JSON[key];
  if (!filename) return null;
  return path.join(process.cwd(), filename);
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, value: unknown): void {
  // Sem engolir erros: quem guarda tem de saber se guardou mesmo.
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf-8");
}

// ── Database pool ─────────────────────────────────────────────────────────────
// When DATABASE_URL is not set the app runs in JSON-only mode: reads and writes
// go directly to the JSON files. This allows local development (VS Code, etc.)
// without a database, and also works on any hosting provider out of the box.

const HAS_DB = !!process.env.DATABASE_URL;

let pool: pg.Pool | null = null;
let schemaInitialized = false;

export function getPool(): pg.Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 15000, // Neon gratuito pode demorar a acordar
      statement_timeout: 8000,        // kill hung queries after 8 s
      idleTimeoutMillis: 30000,
    });
  }
  return pool;
}

// In-flight promise so concurrent callers wait for the same init
let schemaPromise: Promise<void> | null = null;

export async function ensureSchema(): Promise<void> {
  if (!HAS_DB) return;          // no-op in JSON-only mode
  if (schemaInitialized) return;
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    try {
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS admin_config (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);
      // Uploaded site images live in the DB so they are durable on the live
      // (autoscale) site — its filesystem is ephemeral, so files written to
      // public/uploads/ at runtime would vanish on the next restart. Serving
      // images from the DB means an upload in the admin is instantly online
      // with no redeploy.
      await getPool().query(`
        CREATE TABLE IF NOT EXISTS site_images (
          name TEXT PRIMARY KEY,
          content_type TEXT NOT NULL,
          data BYTEA NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);
      schemaInitialized = true;
    } catch (err) {
      // Reset so the next call can retry
      schemaPromise = null;
      console.error("[db] Failed to ensure schema:", err);
    }
  })();
  return schemaPromise;
}

export async function readConfig<T>(key: string, fallback: T): Promise<T> {
  if (!HAS_DB) {
    // JSON-only mode — read directly from the config file
    const jp = jsonFilePath(key);
    return jp ? readJsonFile(jp, fallback) : fallback;
  }
  // In production, wait for the startup JSON→DB seed before serving data.
  // _startupSeed is set to null once complete, so this is a no-op after the first run.
  if (_startupSeed) await _startupSeed;
  try {
    const result = await getPool().query<{ value: T }>(
      "SELECT value FROM admin_config WHERE key = $1",
      [key]
    );
    if (result.rows.length > 0) return result.rows[0].value as T;
    return fallback;
  } catch (err) {
    // Nunca fingir que está vazio: servir valores por omissão com a BD
    // em baixo fazia um guardar seguinte gravar por cima do conteúdo real.
    console.error(`[db] readConfig("${key}") falhou:`, err);
    throw new Error("Não consegui ler o conteúdo guardado. Tenta outra vez daqui a pouco — nada foi alterado.");
  }
}

export async function writeConfig(key: string, value: unknown): Promise<void> {
  const jp = jsonFilePath(key);

  if (!HAS_DB) {
    // JSON-only mode — o ficheiro é a única fonte; se falhar, é erro a sério.
    if (jp) {
      try {
        writeJsonFile(jp, value);
      } catch (err) {
        console.error(`[db] writeConfig("${key}") JSON falhou:`, err);
        throw new Error("Não consegui guardar. O texto continua aí — tenta outra vez, por favor.");
      }
    }
    return;
  }

  // Com base de dados, ela é a fonte de verdade: grava PRIMEIRO na BD e só
  // depois espelha para JSON. Se a BD falhar, lança erro — o admin nunca
  // diz «guardado» quando não guardou (o JSON no alojamento é efémero).
  await ensureSchema();
  try {
    await getPool().query(
      `INSERT INTO admin_config (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value,
             updated_at = EXCLUDED.updated_at`,
      [key, JSON.stringify(value)]
    );
  } catch (err) {
    console.error(`[db] writeConfig("${key}") BD falhou:`, err);
    throw new Error("Não consegui guardar na base de dados. O texto continua aí — tenta outra vez daqui a pouco.");
  }
  if (jp) {
    try { writeJsonFile(jp, value); } catch { /* espelho local é secundário */ }
  }
}

// ── Image storage ─────────────────────────────────────────────────────────────
// Uploaded images are stored in the DB (see the site_images table in
// ensureSchema). This keeps them durable on the live autoscale site and served
// instantly after an admin upload — no redeploy required.

/** True when a Postgres database is configured (DATABASE_URL present). */
export function hasDb(): boolean {
  return HAS_DB;
}

/** Store (or replace) an uploaded image's bytes in the database. */
export async function saveImageToDb(
  name: string,
  contentType: string,
  data: Buffer,
): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `INSERT INTO site_images (name, content_type, data, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (name) DO UPDATE
       SET content_type = EXCLUDED.content_type,
           data = EXCLUDED.data,
           updated_at = EXCLUDED.updated_at`,
    [name, contentType, data],
  );
}

/** Read an uploaded image's bytes from the database, or null if not found. */
export async function readImageFromDb(
  name: string,
): Promise<{ contentType: string; data: Buffer } | null> {
  if (!HAS_DB) return null;
  await ensureSchema();
  const result = await getPool().query<{ content_type: string; data: Buffer }>(
    "SELECT content_type, data FROM site_images WHERE name = $1",
    [name],
  );
  // A genuine miss → null (caller returns 404). DB/query errors are NOT
  // swallowed: they propagate so /media can surface a 500 instead of a
  // misleading 404 during an outage.
  if (result.rows.length === 0) return null;
  return { contentType: result.rows[0].content_type, data: result.rows[0].data };
}

// ── File ↔ key index ─────────────────────────────────────────────────────────
// Build a reverse map: filename → [keys…] so alias handling is deterministic.
// Iteration order of Object.entries() is insertion order, so the *first* key
// in KEY_TO_JSON for each file is the "primary" key; aliases follow.
const FILE_TO_KEYS: Map<string, string[]> = (() => {
  const m = new Map<string, string[]>();
  for (const [key, filename] of Object.entries(KEY_TO_JSON)) {
    if (!m.has(filename)) m.set(filename, []);
    m.get(filename)!.push(key);
  }
  return m;
})();

/** Returns the unique list of JSON config filenames managed by this registry. */
export function getConfigFilenames(): string[] {
  return [...new Set(Object.values(KEY_TO_JSON))];
}

// ── Sync helpers ─────────────────────────────────────────────────────────────

/**
 * Dump every DB key to its corresponding JSON file.
 * Call this BEFORE git commit so the repository always reflects the latest
 * content — even if some keys were saved before the JSON-write logic existed.
 *
 * Alias-safe: for each JSON file, only the primary key's value is written.
 * If the primary key is absent from the DB, the first alias that has a value
 * is used instead.
 */
export async function syncDbToJson(): Promise<void> {
  if (!HAS_DB) return; // JSON-only mode — files are already the source of truth
  try {
    await ensureSchema();
    const result = await getPool().query<{ key: string; value: unknown }>(
      "SELECT key, value FROM admin_config"
    );
    // Index all DB rows by key for O(1) lookup.
    const dbRows = new Map<string, unknown>(result.rows.map((r) => [r.key, r.value]));

    // For each unique file, pick the primary key's value (or first alias with data).
    for (const [filename, keys] of FILE_TO_KEYS) {
      let value: unknown = undefined;
      for (const k of keys) {
        if (dbRows.has(k)) { value = dbRows.get(k); break; }
      }
      if (value === undefined) continue; // nothing in DB for this file
      const jp = path.join(process.cwd(), filename);
      writeJsonFile(jp, value);
    }
  } catch (err) {
    console.warn("[db] syncDbToJson failed (non-critical):", err);
  }
}

/**
 * Seed the DB from JSON files on the filesystem.
 * Called once on server startup in production.
 *
 * Precedence: DB wins.  Uses INSERT … ON CONFLICT DO NOTHING so existing rows
 * (live admin edits) are never overwritten.  Only keys that are absent from the
 * DB (e.g. a brand-new deployment or a new config key added to the codebase) get
 * populated from the JSON files.
 *
 * To update live content: use the admin panel → "Push" button commits the change
 * to the repository.  The DB row is already updated; the JSON file is kept in sync
 * so future fresh deployments start with the current content.
 *
 * Alias-safe: every alias key for a file is inserted so all code paths find data,
 * regardless of which key they use to read.
 *
 * Only skips a file if it cannot be read or cannot be parsed as JSON.
 * Valid empty structures ({} / []) ARE written — they represent intentional clears.
 */
export async function loadJsonToDb(): Promise<void> {
  if (!HAS_DB) return; // JSON-only mode — nothing to seed
  try {
    await ensureSchema();
    for (const [filename, keys] of FILE_TO_KEYS) {
      const jp = path.join(process.cwd(), filename);
      let raw: string;
      try { raw = fs.readFileSync(jp, "utf-8"); } catch { continue; } // file missing — skip
      let value: unknown;
      try { value = JSON.parse(raw); } catch { continue; } // malformed JSON — skip
      // INSERT only — never overwrite existing DB values.
      // The DB is the source of truth for a running deployment; admin changes
      // must survive server restarts. JSON files are only used to seed a
      // brand-new / empty database (fresh deploy or new instance).
      for (const key of keys) {
        try {
          await getPool().query(
            `INSERT INTO admin_config (key, value, updated_at)
             VALUES ($1, $2::jsonb, NOW())
             ON CONFLICT (key) DO NOTHING`,
            [key, JSON.stringify(value)]
          );
        } catch (err) {
          console.warn(`[db] loadJsonToDb("${key}") failed:`, err);
        }
      }
    }
    console.log("[db] loadJsonToDb: startup JSON→DB seed complete.");
  } catch (err) {
    console.warn("[db] loadJsonToDb failed (non-critical):", err);
  }
}

// ── Production startup seed ───────────────────────────────────────────────────
// Kick off the seed immediately when this module is first imported in production.
// readConfig() awaits _startupSeed before serving data, so early requests are
// blocked only for the brief duration of the seed (typically <100 ms).
let _startupSeed: Promise<void> | null = null;
if (process.env.NODE_ENV === "production" && HAS_DB) {
  _startupSeed = loadJsonToDb().finally(() => { _startupSeed = null; });
}

/** @internal – exported only so readConfig can await it. */
export function getStartupSeedPromise(): Promise<void> | null {
  return _startupSeed;
}
