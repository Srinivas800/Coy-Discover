import { load, publicProfile, uidFrom } from "../../lib/db";

// GET /api/matches -> mutual matches only
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const db = await load(uidFrom(req));
  const out = db.matches
    .map((m) => ({
      ...publicProfile(db.profiles.find((p) => p.id === m.profileId)),
      matchedAt: m.matchedAt,
    }))
    .reverse();
  res.json(out);
}
