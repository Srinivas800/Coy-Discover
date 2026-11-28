import { load, save, publicProfile, uidFrom } from "../../lib/db";

// POST /api/swipe { profileId, action: "like" | "pass" } -> { match, profile }
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const uid = uidFrom(req);
  const { profileId, action } = req.body || {};
  if (!["like", "pass"].includes(action))
    return res.status(400).json({ error: "action must be like or pass" });

  const db = await load(uid);
  const profile = db.profiles.find((p) => p.id === Number(profileId));
  if (!profile) return res.status(404).json({ error: "profile not found" });

  // Already swiped: idempotent, never re-record or re-announce a match
  if (db.swipes[profile.id]) return res.json({ match: false, alreadySwiped: true });

  db.swipes[profile.id] = action;
  // Match only when it's a like AND they already liked the user
  const match = action === "like" && profile.likesMe;
  if (match) db.matches.push({ profileId: profile.id, matchedAt: new Date().toISOString() });
  await save(uid, db);

  // Profile details only returned on a mutual match
  res.json({ match, profile: match ? publicProfile(profile) : undefined });
}
