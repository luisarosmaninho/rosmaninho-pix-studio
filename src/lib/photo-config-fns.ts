import { createServerFn } from "@tanstack/react-start";
import fs from "fs";
import path from "path";
import { readConfig, writeConfig } from "./db";
import {
  checkAdminPassword, hasAdminSession, startAdminSession, endAdminSession,
  assertLoginAllowed, recordLoginFailure, recordLoginSuccess, verifyPasswordOnly,
} from "./admin-auth";

export type PhotoConfig = {
  hidden: string[];
  order: string[];
};

const PHOTOS_CONFIG_JSON = path.join(process.cwd(), "photos-config.json");

async function readPhotoConfig(): Promise<PhotoConfig> {
  const fromDb = await readConfig<PhotoConfig | null>("photo_config", null);
  if (fromDb !== null) return fromDb;
  // Migration from legacy JSON file
  try {
    const legacy = JSON.parse(fs.readFileSync(PHOTOS_CONFIG_JSON, "utf-8")) as PhotoConfig;
    await writeConfig("photo_config", legacy);
    return legacy;
  } catch {
    return { hidden: [], order: [] };
  }
}

export const getPhotoConfig = createServerFn({ method: "GET" }).handler(
  async () => readPhotoConfig()
);

/** Login: verifica a palavra-passe (com travão) e emite a sessão. */
export const verifyAdminPassword = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as { password: string })
  .handler(({ data }) => {
    assertLoginAllowed();
    try {
      verifyPasswordOnly(data.password);
    } catch (err) {
      // Falta de configuração não conta como tentativa falhada dela.
      if (process.env.ADMIN_PASSWORD) recordLoginFailure();
      throw err;
    }
    recordLoginSuccess();
    startAdminSession();
    return { ok: true };
  });

/** A página do admin pergunta isto antes de pedir qualquer conteúdo. */
export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  return { authenticated: hasAdminSession() };
});

/** Botão Sair: apaga a sessão. */
export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  endAdminSession();
  return { ok: true };
});

export const savePhotoConfig = createServerFn({ method: "POST" })
  .validator(
    (data: unknown) =>
      data as { password: string; hidden: string[]; order: string[] }
  )
  .handler(async ({ data }) => {
    checkAdminPassword(data.password);
    const config: PhotoConfig = { hidden: data.hidden, order: data.order };
    await writeConfig("photo_config", config);
    return { ok: true };
  });
