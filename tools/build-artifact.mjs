// Fabrique la copie de l'appli pour la page Claude : un seul fichier, avec i18n.js à l'intérieur.
// Usage : node tools/build-artifact.mjs sortie.html
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "app.html"), "utf8"), js = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
const out = html.replace(/<script src="i18n\.js[^"]*"><\/script>/, () => "<script>\n" + js + "</script>");
if (out === html) throw new Error("Balise i18n.js introuvable dans app.html");
// La copie n'a pas niveau.html à côté d'elle : le lien va vers le site
fs.writeFileSync(process.argv[2], out.replace('href="niveau.html"', 'href="https://elicaflip.github.io/frenchclasses-live/niveau.html" target="_blank" rel="noopener"'));
