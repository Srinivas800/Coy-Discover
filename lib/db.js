import fs from "fs";
import path from "path";
import { makeProfiles } from "./seed";

// Each browser gets its own copy of the data (keyed by a client id), so a demo on one
// device never affects another and Reset restores the original 32 profiles.
// Storage: Netlify Blobs when deployed on Netlify (read-only disk), JSON files locally,
// in-memory as a last-resort fallback.
const DIR = path.join(process.cwd(), "data");
const onNetlify = !!(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT);
const mem = {};

const fresh = () => ({ profiles: makeProfiles(), swipes: {}, matches: [] });
export const uidFrom = (req) =>
  String(req.headers["x-user-id"] || "default")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40) || "default";

async function blobs() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "coy", consistency: "strong" });
}
const fileFor = (uid) => path.join(DIR, `db-${uid}.json`);

export async function load(uid) {
  try {
    if (onNetlify) {
      const store = await blobs();
      let db = await store.get(`db-${uid}`, { type: "json" });
      if (!db) {
        db = fresh();
        await store.setJSON(`db-${uid}`, db);
      }
      return db;
    }
    const f = fileFor(uid);
    if (!fs.existsSync(f)) {
      const db = fresh();
      fs.mkdirSync(DIR, { recursive: true });
      fs.writeFileSync(f, JSON.stringify(db, null, 2));
      return db;
    }
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch (e) {
    console.error("storage unavailable, using memory:", e.message);
    if (!mem[uid]) mem[uid] = fresh();
    return mem[uid];
  }
}

export async function save(uid, db) {
  mem[uid] = db;
  try {
    if (onNetlify) return await (await blobs()).setJSON(`db-${uid}`, db);
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(fileFor(uid), JSON.stringify(db, null, 2));
  } catch (e) {
    console.error("save failed, kept in memory:", e.message);
  }
}

export async function reset(uid) {
  const db = fresh();
  await save(uid, db);
  return db;
}

// Strip server-only fields. `likesMe` must never reach the client.
export const publicProfile = ({ likesMe, ...p }) => p;
