// Petit serveur statique pour les tests (sert le dossier _site).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

export async function demarrerServeur(racine) {
  const serveur = createServer(async (req, res) => {
    let chemin = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (chemin.endsWith("/")) chemin += "index.html";
    try {
      const corps = await readFile(join(racine, chemin));
      res.writeHead(200, { "Content-Type": types[extname(chemin)] ?? "application/octet-stream" });
      res.end(corps);
    } catch {
      res.writeHead(404).end("Introuvable");
    }
  });
  await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
  return { base: `http://127.0.0.1:${serveur.address().port}`, fermer: () => serveur.close() };
}
