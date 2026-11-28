import { load, publicProfile, uidFrom } from "../../lib/db";

// GET /api/feed -> profiles the user has not swiped on yet
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const db = await load(uidFrom(req));
  res.json(db.profiles.filter((p) => !db.swipes[p.id]).map(publicProfile));
}
