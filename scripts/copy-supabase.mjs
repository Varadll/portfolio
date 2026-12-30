#!/usr/bin/env node
/**
 * Copies the portfolio's content from one Supabase project to another:
 * every table row the old key can read, plus every image/PDF in storage that
 * those rows link to. Links are rewritten to the new project.
 *
 * It only READS from the old project. Safe to run again: rows are upserted
 * by id (site_settings by key) and files are overwritten.
 *
 * Before running: create the new project and run supabase-new-project.sql in
 * its SQL editor.
 *
 * Usage (from the repo root; no keys are written to disk):
 *
 *   OLD_SUPABASE_URL=https://old-ref.supabase.co \
 *   OLD_SUPABASE_KEY=<old anon key, or old service-role key if you have it> \
 *   NEW_SUPABASE_URL=https://new-ref.supabase.co \
 *   NEW_SUPABASE_SERVICE_KEY=<new project's service_role key> \
 *   node scripts/copy-supabase.mjs
 *
 * No copy of the old anon key? Leave OLD_SUPABASE_KEY out and set
 * OLD_SITE_URL=https://your-live-site instead: the key is public and is read
 * from the site's JavaScript, the same way a visitor's browser receives it.
 *
 * Add DRY_RUN=1 to see what would be copied without writing anything.
 *
 * With only the old ANON key, Row Level Security hides draft projects and
 * contact messages, so those are not copied; everything visitors can see is.
 */

const BUCKET = "portfolio-images";
// Parents before children (project_testimonials references projects).
const TABLES = [
  ["site_settings", "key"],
  ["projects", "id"],
  ["project_testimonials", "id"],
  ["experience", "id"],
  ["education", "id"],
  ["certifications", "id"],
  ["posts", "id"],
  ["contact_messages", "id"],
];

const env = (name) => {
  const v = process.env[name]?.trim();
  if (!v) {
    console.error(`Missing ${name}. See the usage notes at the top of this file.`);
    process.exit(1);
  }
  return v.replace(/\/$/, "");
};

const OLD_URL = env("OLD_SUPABASE_URL");
let OLD_KEY = process.env.OLD_SUPABASE_KEY?.trim();
const NEW_URL = env("NEW_SUPABASE_URL");
const NEW_KEY = env("NEW_SUPABASE_SERVICE_KEY");
const DRY_RUN = process.env.DRY_RUN === "1";

if (OLD_URL === NEW_URL) {
  console.error("OLD_SUPABASE_URL and NEW_SUPABASE_URL are the same project.");
  process.exit(1);
}

const headers = (key, extra = {}) => ({ apikey: key, Authorization: `Bearer ${key}`, ...extra });

async function readTable(table) {
  const rows = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    const res = await fetch(`${OLD_URL}/rest/v1/${table}?select=*`, {
      headers: headers(OLD_KEY, { Range: `${from}-${from + page - 1}`, "Range-Unit": "items" }),
    });
    if (res.status === 404 || res.status === 400) return null; // table not in old project
    if (!res.ok && res.status !== 206) {
      throw new Error(`read ${table}: ${res.status} ${await res.text()}`);
    }
    const batch = await res.json();
    rows.push(...batch);
    if (batch.length < page) return rows;
  }
}

/** Columns each table has in the NEW project (from PostgREST's OpenAPI). */
async function newColumns() {
  const res = await fetch(`${NEW_URL}/rest/v1/`, { headers: headers(NEW_KEY) });
  if (!res.ok) throw new Error(`read new schema: ${res.status} ${await res.text()}`);
  const spec = await res.json();
  const out = {};
  for (const [name, def] of Object.entries(spec.definitions ?? {})) {
    out[name] = new Set(Object.keys(def.properties ?? {}));
  }
  return out;
}

async function upsert(table, conflict, rows) {
  for (let i = 0; i < rows.length; i += 200) {
    const res = await fetch(`${NEW_URL}/rest/v1/${table}?on_conflict=${conflict}`, {
      method: "POST",
      headers: headers(NEW_KEY, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify(rows.slice(i, i + 200)),
    });
    if (!res.ok) throw new Error(`write ${table}: ${res.status} ${await res.text()}`);
  }
}

async function copyFile(path) {
  const src = `${OLD_URL}/storage/v1/object/public/${path}`;
  const res = await fetch(src);
  if (!res.ok) throw new Error(`download ${path}: ${res.status}`);
  const body = Buffer.from(await res.arrayBuffer());
  if (DRY_RUN) return body.length;
  const up = await fetch(`${NEW_URL}/storage/v1/object/${path}`, {
    method: "POST",
    headers: headers(NEW_KEY, {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      "x-upsert": "true",
      "cache-control": "max-age=31536000",
    }),
    body,
  });
  if (!up.ok) throw new Error(`upload ${path}: ${up.status} ${await up.text()}`);
  return body.length;
}

/** True for a public (anon/publishable) key of the old project, never a secret one. */
function isOldPublicKey(key) {
  if (key.startsWith("sb_publishable_")) return true;
  try {
    const claims = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString());
    return claims.role === "anon" && (!claims.ref || claims.ref === new URL(OLD_URL).hostname.split(".")[0]);
  } catch {
    return false;
  }
}

/** Finds the old public key in the JavaScript the live site serves. */
async function findPublicKey(site) {
  const scripts = new Set();
  const keyRe = /eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+|sb_publishable_[\w-]+/g;
  for (const page of ["/", "/admin/login"]) {
    const res = await fetch(new URL(page, site));
    if (!res.ok) continue;
    const html = await res.text();
    for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)]+?\.js/g)) scripts.add(m[0]);
  }
  for (const path of scripts) {
    const res = await fetch(new URL(path, site));
    if (!res.ok) continue;
    const found = (await res.text()).match(keyRe)?.find(isOldPublicKey);
    if (found) return found;
  }
  throw new Error(
    `could not find the old public key on ${site} (checked ${scripts.size} scripts). Is that your live site's address?`
  );
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function main() {
  console.log(`From ${OLD_URL}\nTo   ${NEW_URL}${DRY_RUN ? "\n(DRY RUN: nothing will be written)" : ""}\n`);

  if (!OLD_KEY) {
    OLD_KEY = await findPublicKey(env("OLD_SITE_URL"));
    console.log("Found the old public key on the live site.\n");
  }

  const columns = await newColumns();
  const missing = TABLES.map(([t]) => t).filter((t) => !columns[t]);
  if (missing.length) {
    console.error(
      `The new project is missing tables: ${missing.join(", ")}.\n` +
        "Run supabase-new-project.sql in the new project's SQL editor first."
    );
    process.exit(1);
  }

  // 1. Read everything first.
  const data = {};
  for (const [table] of TABLES) {
    const rows = await readTable(table);
    data[table] = rows ?? [];
    console.log(`read  ${table.padEnd(22)} ${rows === null ? "(not in old project)" : `${rows.length} rows`}`);
  }

  // 2. Copy every storage file the rows link to.
  const oldBase = `${OLD_URL}/storage/v1/object/public/`;
  const newBase = `${NEW_URL}/storage/v1/object/public/`;
  const linkRe = new RegExp(`${escapeRe(oldBase)}(${BUCKET}/[^"'\\s)<>\\\\?#]+)`, "g");
  const paths = new Set();
  for (const m of JSON.stringify(data).matchAll(linkRe)) paths.add(decodeURIComponent(m[1]));

  console.log(`\nfiles ${paths.size} linked from the content`);
  let bytes = 0;
  const failed = [];
  for (const p of paths) {
    try {
      bytes += await copyFile(p.split("/").map(encodeURIComponent).join("/"));
      process.stdout.write(".");
    } catch (err) {
      failed.push(`${p}: ${err.message}`);
      process.stdout.write("x");
    }
  }
  console.log(`\nfiles copied: ${paths.size - failed.length} (${(bytes / 1048576).toFixed(1)} MB)`);
  failed.forEach((f) => console.warn(`  could not copy ${f}`));

  // 3. Rewrite links and keep only columns the new tables have.
  const rewritten = JSON.parse(JSON.stringify(data).split(oldBase).join(newBase));
  for (const [table, conflict] of TABLES) {
    const cols = columns[table];
    const rows = rewritten[table].map((r) =>
      Object.fromEntries(Object.entries(r).filter(([k]) => cols.has(k)))
    );
    if (rows.length && !DRY_RUN) await upsert(table, conflict, rows);
    console.log(`${DRY_RUN ? "would write" : "wrote"} ${table.padEnd(22)} ${rows.length} rows`);
  }

  if (!data.projects.some((p) => p.status === "draft")) {
    console.log("\nNote: no draft projects were readable (normal with the anon key).");
  }
  if (data.contact_messages.length === 0) {
    console.log("Note: contact messages are not readable with the anon key, so none were copied.");
  }
  console.log(
    "\nDone. Next: in the new project, Authentication → Users → Add user with your ADMIN_EMAIL,\n" +
      "then update the three Supabase variables in Netlify and redeploy."
  );
}

main().catch((err) => {
  console.error(`\nFailed: ${err.message}`);
  process.exit(1);
});
