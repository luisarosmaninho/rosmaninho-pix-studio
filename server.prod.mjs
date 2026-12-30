/**
 * Production HTTP server for TanStack Start.
 *
 * `vite build` produces:
 *   dist/server/server.js  — SSR handler (exports { fetch })
 *   dist/client/           — static assets (CSS, JS, images, …)
 *
 * This wrapper:
 *   1. Serves static files from dist/client/ (with proper caching)
 *   2. Passes everything else to the TanStack Start fetch handler
 */

import { createServer }            from "node:http";
import { Readable }                from "node:stream";
import { createReadStream, readFileSync, statSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { join, extname }           from "node:path";
import { fileURLToPath }           from "node:url";

const __dirname  = fileURLToPath(new URL(".", import.meta.url));
const STATIC_DIR = join(__dirname, "dist", "client");
const PORT       = Number(process.env.PORT ?? 5000);
const HOST       = "0.0.0.0";

// ── Static file MIME types ────────────────────────────────────────────────────
const MIME = {
  ".js":    "application/javascript; charset=utf-8",
  ".mjs":   "application/javascript; charset=utf-8",
  ".css":   "text/css; charset=utf-8",
  ".html":  "text/html; charset=utf-8",
  ".json":  "application/json",
  ".png":   "image/png",
  ".jpg":   "image/jpeg",
  ".jpeg":  "image/jpeg",
  ".gif":   "image/gif",
  ".svg":   "image/svg+xml",
  ".webp":  "image/webp",
  ".ico":   "image/x-icon",
  ".woff":  "font/woff",
  ".woff2": "font/woff2",
  ".ttf":   "font/ttf",
  ".xml":   "application/xml; charset=utf-8",
  ".txt":   "text/plain; charset=utf-8",
};

// Tipos de texto que vale a pena comprimir (imagens já vêm comprimidas).
const COMPRESSIBLE = new Set([".js", ".mjs", ".css", ".html", ".json", ".svg", ".xml", ".txt"]);
const compressedCache = new Map(); // filePath+encoding -> { mtimeMs, body }

/** Corpo comprimido (brotli/gzip) de um ficheiro de texto, com cache em memória. */
function compressedBody(filePath, stat, acceptEncoding) {
  const encoding = /\bbr\b/.test(acceptEncoding)
    ? "br"
    : /\bgzip\b/.test(acceptEncoding)
      ? "gzip"
      : null;
  if (!encoding || stat.size < 1024 || stat.size > 2 * 1024 * 1024) return null;
  const key = `${filePath}:${encoding}`;
  const hit = compressedCache.get(key);
  if (hit && hit.mtimeMs === stat.mtimeMs) return { encoding, body: hit.body };
  const raw = readFileSync(filePath);
  const body = encoding === "br" ? brotliCompressSync(raw) : gzipSync(raw, { level: 9 });
  compressedCache.set(key, { mtimeMs: stat.mtimeMs, body });
  return { encoding, body };
}

/**
 * Cache-Control por caminho:
 * - /assets/ (hash do Vite), /img/<nome>-<hash>-<largura>.webp (hash do
 *   original, gerado no build) e /uploads/ (nome único por upload):
 *   imutável, 1 ano.
 * - Restantes /img/ (favicon, ícones, OG — nomes estáveis): 1 dia.
 * - O resto: 1 hora.
 */
function cacheControlFor(pathname) {
  if (
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/uploads/") ||
    /^\/img\/.+-[0-9a-f]{8}-\d+\.webp$/.test(pathname)
  ) {
    return "public, max-age=31536000, immutable";
  }
  if (pathname.startsWith("/img/")) {
    return "public, max-age=86400, stale-while-revalidate=604800";
  }
  return "public, max-age=3600";
}

/**
 * Try to serve a static file from dist/client/.
 * Returns true if the response was handled, false to fall through to SSR.
 */
function tryServeStatic(nodeReq, nodeRes) {
  const pathname = decodeURIComponent(nodeReq.url.split("?")[0]);
  const filePath = join(STATIC_DIR, pathname);

  // Prevent directory traversal
  if (!filePath.startsWith(STATIC_DIR)) return false;

  try {
    const stat = statSync(filePath);
    if (!stat.isFile()) return false;

    const ext = extname(filePath);
    const mime = MIME[ext] ?? "application/octet-stream";
    nodeRes.statusCode = 200;
    nodeRes.setHeader("Content-Type", mime);
    nodeRes.setHeader("Cache-Control", cacheControlFor(pathname));

    const compressed = COMPRESSIBLE.has(ext)
      ? compressedBody(filePath, stat, nodeReq.headers["accept-encoding"] ?? "")
      : null;
    if (compressed) {
      nodeRes.setHeader("Content-Encoding", compressed.encoding);
      nodeRes.setHeader("Vary", "Accept-Encoding");
      nodeRes.setHeader("Content-Length", compressed.body.length);
      nodeRes.end(nodeReq.method === "HEAD" ? undefined : compressed.body);
      return true;
    }

    nodeRes.setHeader("Content-Length", stat.size);
    if (nodeReq.method === "HEAD") {
      nodeRes.end();
      return true;
    }
    createReadStream(filePath).pipe(nodeRes);
    return true;
  } catch {
    return false;
  }
}

// ── Load the TanStack Start SSR handler ───────────────────────────────────────
const { default: handler } = await import("./dist/server/server.js");

// ── HTTP server ───────────────────────────────────────────────────────────────
const server = createServer(async (nodeReq, nodeRes) => {
  // 1. Static assets first (CSS, JS, images, fonts, robots.txt, …)
  if (tryServeStatic(nodeReq, nodeRes)) return;

  // 2. Build Web API Request
  const headers = {};
  for (let i = 0; i < nodeReq.rawHeaders.length; i += 2) {
    const key = nodeReq.rawHeaders[i].toLowerCase();
    const val = nodeReq.rawHeaders[i + 1];
    headers[key] = headers[key] ? `${headers[key]}, ${val}` : val;
  }

  const proto = headers["x-forwarded-proto"] ?? "https";
  const host  = headers["x-forwarded-host"] ?? headers["host"] ?? `localhost:${PORT}`;
  const url   = `${proto}://${host}${nodeReq.url}`;

  let body = undefined;
  if (nodeReq.method !== "GET" && nodeReq.method !== "HEAD") {
    const chunks = [];
    for await (const chunk of nodeReq) chunks.push(chunk);
    if (chunks.length) body = Buffer.concat(chunks);
  }

  const request = new Request(url, {
    method:  nodeReq.method,
    headers,
    ...(body != null ? { body } : {}),
  });

  // 3. SSR handler
  try {
    const response = await handler.fetch(request, {}, {
      waitUntil() {},
      passThroughOnException() {},
    });

    nodeRes.statusCode = response.status;
    response.headers.forEach((v, k) => nodeRes.setHeader(k, v));

    if (response.body) {
      // Stream the response — required for TanStack Start streaming SSR
      Readable.fromWeb(response.body).pipe(nodeRes);
    } else {
      nodeRes.end();
    }
  } catch (err) {
    console.error("[server] unhandled error:", err);
    if (!nodeRes.headersSent) {
      nodeRes.statusCode = 500;
      nodeRes.end("Internal Server Error");
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
