// Serveur de test : le serveur intégré de PHP sert le dossier _site, comme
// l'hébergement LWS (pages statiques + formulaire de contact en PHP).
// Les messages du formulaire sont enregistrés dans un dossier temporaire au
// lieu d'être envoyés par courriel.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function portLibre() {
  return new Promise((ok) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });
}

export async function demarrerServeur(racine, { delaiMin = "0" } = {}) {
  const port = await portLibre();
  const routeur = new URL("./routeur-php.php", import.meta.url).pathname;
  const processus = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", racine, routeur], {
    env: { ...process.env, CONTACT_MODE: "fichier", CONTACT_DELAI_MIN: delaiMin, CONTACT_TMP: mkdtempSync(join(tmpdir(), "contact-")) },
    stdio: ["ignore", "ignore", "pipe"],
  });
  processus.on("error", (e) => {
    console.error(`Impossible de lancer PHP (${e.message}). PHP 8.1 ou plus doit être installé.`);
    process.exit(1);
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(base + "/");
      break;
    } catch {
      await new Promise((ok) => setTimeout(ok, 100));
    }
  }
  return { base, fermer: () => processus.kill() };
}
