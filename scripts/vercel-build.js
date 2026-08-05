#!/usr/bin/env node
// `vercel build` ne traduit pas les `rewrites` de vercel.json en config Build
// Output API pour un projet sans framework détecté + buildCommand personnalisé.
// On génère donc directement .vercel/output/{static,config.json} à la main :
// un rewrite par route dynamique exportée (fichiers contenant "[...]"), pour
// que /households/join/CODE (et toutes les autres routes à paramètres)
// répondent correctement même chargées à froid, pas seulement en navigation
// interne à l'app déjà chargée.
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const distDir = path.join(root, "dist");
const outputDir = path.join(root, ".vercel", "output");
const staticDir = path.join(outputDir, "static");

execSync("npx expo export --platform web", { stdio: "inherit", cwd: root });

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(staticDir, { recursive: true });
fs.cpSync(distDir, staticDir, { recursive: true });

function walkHtmlFiles(dir, base = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const rel = path.join(base, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walkHtmlFiles(path.join(dir, entry.name), rel));
    } else if (entry.name.endsWith(".html")) {
      files.push(rel.split(path.sep).join("/"));
    }
  }
  return files;
}

const htmlFiles = walkHtmlFiles(distDir).map((f) => "/" + f);
// Les variantes préfixées par les groupes de routes ("(app)"/"(auth)") sont
// des doublons du même contenu sous une URL différente : on ne route que
// vers les chemins canoniques (sans groupe).
const dynamicFiles = htmlFiles
  .filter((f) => f.includes("[") && !f.startsWith("/(app)") && !f.startsWith("/(auth)"))
  // Chemins les plus profonds (plus de segments) en premier, pour que par ex.
  // ".../items/[itemId]/edit" soit tenté avant ".../[householdId]" tout court.
  .sort((a, b) => b.split("/").length - a.split("/").length);

const routes = [{ handle: "filesystem" }];
for (const file of dynamicFiles) {
  const withoutExt = file.replace(/\.html$/, "");
  const pattern = withoutExt.replace(/\[([^\]]+)\]/g, (_match, name) => `(?<${name}>[^/]+)`);
  routes.push({ src: `^${pattern}$`, dest: file });
}

// Pages statiques exportées à plat (ex. login.html) : une règle explicite par
// fichier pour accepter /login sans extension. Une règle générique du genre
// `check: true` sur "tout ce qui n'a pas de point" a été testée mais casse
// silencieusement la résolution des routes dynamiques ci-dessus déployées
// après elle (constaté empiriquement sur Vercel) — d'où des règles à plat.
const staticFiles = htmlFiles.filter(
  (f) => !f.includes("[") && !f.startsWith("/(app)") && !f.startsWith("/(auth)") && f !== "/index.html",
);
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
for (const file of staticFiles) {
  const withoutExt = file.replace(/\.html$/, "").replace(/\/index$/, "") || "/";
  if (withoutExt === "/") continue;
  routes.push({ src: `^${escapeRegex(withoutExt)}$`, dest: file });
}

fs.writeFileSync(
  path.join(outputDir, "config.json"),
  JSON.stringify({ version: 3, routes }, null, 2),
);

console.log(`vercel-build: wrote ${routes.length - 1} dynamic route rule(s) to .vercel/output/config.json`);
