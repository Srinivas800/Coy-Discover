# Coy – Discover tab

Swipe-based discovery built with Next.js (pages router + API routes). Data persists in `data/db.json` (auto-created).

## Run
```bash
npm install
npm run dev   # http://localhost:3000
```

## What's here
- 32 seeded profiles; ~55% have already liked the logged-in user (server-side `likesMe` flag).
- **Home** tab is blank, **Discover** has the swipe deck, **Matches** lists mutual matches.
- Drag a card (touch/mouse) or use ✕ / ♥ buttons (or ← / → keys). Past a threshold the card flies off; LIKE/PASS stamps fade in while dragging.
- Empty state when the feed is exhausted (with a "Reset demo data" button).

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/feed` | Un-swiped profiles, `likesMe` stripped |
| POST | `/api/swipe` | `{profileId, action: "like"|"pass"}` -> `{match, profile?}` |
| GET | `/api/matches` | Mutual matches only |
| POST | `/api/reset` | Demo helper |

## Privacy (the core promise)
- `likesMe` never leaves the server; `publicProfile()` strips it from every response.
- `/api/swipe` returns profile data only when `match === true`.
- Seed order is shuffled so feed order doesn't hint at who liked you.
- Swipes are idempotent; a swiped profile is filtered out server-side and can't re-match.

## Notes
Uses a JSON file, so deploy somewhere with a writable filesystem (or swap `lib/db.js` for SQLite/Postgres).
"# Coy-Discover" 
"# Coy-Discover" 
