// ============================================================
// STVN — Library loader
// Reads curated JSON content from content/library/*.json (one per
// discipline) and content/bios/*.json (one per mentor). Cached in
// memory on first use; falls back gracefully if a file is missing.
//
// Discipline library JSON shape (content/library/<area>.json):
// {
//   "area": "debating",
//   "intro": "one-paragraph orientation",
//   "principles": [
//     { "title": "...", "summary": "...", "detail": "...",
//       "practice": "a concrete way to apply it" }
//   ],
//   "teachings": [
//     { "mentor": "socrates", "title": "...", "lesson": "...",
//       "application": "..." }
//   ]
// }
//
// Bio JSON shape (content/bios/<mentor>.json):
// {
//   "mentor": "socrates",
//   "lifespan": "470–399 BC",
//   "title": "Athenian philosopher",
//   "summary": "2–3 sentence overview",
//   "life": ["paragraph", "paragraph", ...],
//   "ideas": [ { "name": "...", "detail": "..." } ],
//   "works": ["..."],          // optional
//   "quotes": ["..."],         // attributed/traditional; optional
//   "apply": ["how to use this figure in daily life", ...],
//   "learnMore": ["book / source suggestions"]   // optional
// }
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AREAS } from "./areas.js";
import { MENTORS } from "./personas.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIR = path.join(__dirname, "..", "content", "library");
const BIO_DIR = path.join(__dirname, "..", "content", "bios");

const cache = { lib: new Map(), bio: new Map() };

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch (e) {
    return null;
  }
}

export function getLibrary(areaId) {
  if (!AREAS[areaId]) return null;
  if (cache.lib.has(areaId)) return cache.lib.get(areaId);
  const data = readJson(path.join(LIB_DIR, `${areaId}.json`));
  const out = data || { area: areaId, intro: "", principles: [], teachings: [] };
  cache.lib.set(areaId, out);
  return out;
}

export function getBio(mentorId) {
  if (!MENTORS[mentorId]) return null;
  if (cache.bio.has(mentorId)) return cache.bio.get(mentorId);
  const data = readJson(path.join(BIO_DIR, `${mentorId}.json`));
  cache.bio.set(mentorId, data); // may be null if no bio yet
  return data;
}

// Index for the library landing page: area + counts + which mentors
// teach in it (those with a bio get a working "delve deeper" link).
export function libraryIndex() {
  return Object.values(AREAS).map((a) => {
    const lib = getLibrary(a.id);
    return {
      id: a.id,
      name: a.name,
      kicker: a.kicker,
      dek: a.dek,
      principleCount: (lib.principles || []).length,
      teachingCount: (lib.teachings || []).length
    };
  });
}

// All mentors with whether a bio exists, for the "Lives" index.
export function biosIndex() {
  return Object.values(MENTORS)
    .filter((m) => m.id !== "coach")
    .map((m) => {
      const bio = getBio(m.id);
      return {
        id: m.id,
        name: m.name,
        group: m.group,
        era: m.era,
        blurb: m.blurb,
        hasBio: Boolean(bio)
      };
    });
}

export function clearLibraryCache() {
  cache.lib.clear();
  cache.bio.clear();
}
