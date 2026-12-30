#!/usr/bin/env node
/**
 * Tira do pacote publicado (dist/client) os originais antigos de
 * public/ que já ninguém referencia: favicon.png, icon-192/512.png,
 * images/ (fundos de vídeo) e og/ (originais das imagens de partilha).
 *
 * Os ficheiros continuam no repositório, em public/, como fontes do
 * build (scripts/generate-images.mjs gera a partir deles as variantes
 * leves em /img/); só deixam de ser copiados para o site publicado,
 * onde nenhum visitante os descarregava. Poupa ~14,8 MB no pacote.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = path.join(root, "dist", "client");
const PRUNE = ["favicon.png", "icon-192.png", "icon-512.png", "images", "og"];

let removed = 0;
for (const name of PRUNE) {
  const target = path.join(clientDir, name);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    removed++;
  }
}
console.log(`[pacote] originais antigos fora do dist (${removed} caminhos removidos)`);
