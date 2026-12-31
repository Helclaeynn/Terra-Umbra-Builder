// Une page enregistrée en base sans son index (l'éditeur du site ne le garde pas) reste trouvée par le MJ,
// et ce qu'elle réserve au MJ reste introuvable pour un visiteur. Base simulée : aucune donnée réelle.
import assert from "node:assert/strict";
import pg from "pg";
import fastify from "fastify";

process.env.CONTENT_SOURCE = "db";
process.env.DATABASE_URL ??= "postgres://simulee"; // db.js l'exige ; aucune requête ne part
let role = null;
const page = {
  slug: "page-temoin", title: "Page témoin", status: "published", visibility: "public", version: 2,
  fields: { category: "Personnages" }, tags: [], tags_verite: [], tags_mj: [],
  body: { id: "page-temoin", title: "Page témoin", category: "Personnages", sections: [
    { id: "public", title: "Présentation", blocks: [{ type: "p", text: "Un mot ordinaire : zibeline." }] },
    { id: "reserve", title: "Profils", audience: "mj", blocks: [{ type: "p", text: "Un mot réservé : quetzal." }] }
  ] }
};
pg.Pool.prototype.query = async function (sql) {
  const text = String(sql);
  let rows = [];
  if (text.includes("FROM sessions s")) rows = role ? [{ id: "audit", email: "audit@example.invalid", display_name: "Audit", role, is_active: true }] : [];
  else if (text.includes("FROM content_entry") && text.includes("type = 'regle'")) rows = [{ fields: { titres: {} } }];
  else if (text.includes("FROM content_entry") && text.includes("type = 'article'") && !text.includes("count(")) rows = [page];
  return { rows, rowCount: rows.length };
};

const { registerCompendiumRoutes } = await import("../dist/compendium.js");
const app = fastify();
await registerCompendiumRoutes(app);
const total = async (q) => {
  const response = await app.inject({
    method: "GET", url: `/api/compendium/search?q=${q}`, headers: role ? { cookie: "__Host-tuc_session=audit" } : {}
  });
  assert.equal(response.statusCode, 200, response.body);
  return response.json().total;
};

for (const reader of [null, "gm", "admin"]) {
  role = reader;
  assert.equal(await total("zibeline"), 1, `${reader ?? "visiteur"} : page introuvable`);
  assert.equal(await total("quetzal"), reader ? 1 : 0, `${reader ?? "visiteur"} : texte réservé au MJ`);
}
await app.close();
console.log("RECHERCHE MJ OK — une page enregistrée depuis l'éditeur se trouve ; le réservé reste réservé");
process.exit(0);
