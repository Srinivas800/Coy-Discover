import { reset, uidFrom } from "../../lib/db";

// POST /api/reset -> demo helper: wipe swipes/matches and re-seed
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  await reset(uidFrom(req));
  res.json({ ok: true });
}
