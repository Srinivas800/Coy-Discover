# Coy: Discover Tab

 **you never find out who liked you unless it is mutual.**

**Live demo:** https://coydiscover.netlify.app/

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Getting Started](#getting-started)
4. [Project Structure](#project-structure)
5. [API Reference](#api-reference)
6. [Privacy Design](#privacy-design)
7. [How to Demo](#how-to-demo)

---

## Features

* **Tab bar** with a blank **Home** tab, the **Discover** tab and a **Matches** tab.
* **Swipe deck:** one profile card at a time. Swipe right to like and left to pass.
  * Drag gestures on mobile (touch) and desktop (mouse).
  * Buttons (✕ and ♥) and the ← / → arrow keys on desktop.
  * Smooth fly-off animation, a tilting card, and LIKE / PASS stamps that fade in as you drag.
* **No repeats:** a swiped profile never appears again, including after a reload.
* **Empty state** when there are no profiles left, with a "Reset demo data" button.
* **Matching:** a match happens only when both people have liked each other, and an **"It's a match!"** screen appears at that moment.
* **Matches view** listing every mutual match, newest first.
* **Persistence:** swipes and matches survive page reloads.
* **Reset button:** the **↻ Reset** button in the header restores all 32 original profiles and clears all matches, so the demo can be repeated.
* **Separate data per browser:** each browser gets its own copy of the data, so one person's demo never affects another's.
* **32 seeded profiles** (name, age, photo, bio, city or college, interests). About 55% have already liked the logged-in user, so matches happen during a demo.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 with Next.js 14 (pages router), mobile-first CSS |
| Backend | Next.js API routes (Node.js) |
| Data | Netlify Blobs when deployed, JSON files in `data/` when run locally (created automatically) |
| Auth | None. A single user per browser is assumed, as the assignment allows |

## Getting Started

**Requirements:** Node.js 18.17 or newer.

```bash
# 1. Clone the repo
git clone https://github.com/Srinivas800/Coy-Discover.git
cd Coy-Discover

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open http://localhost:3000. On desktop, use your browser's device toolbar (F12) to see the mobile layout.

## Project Structure

```
Coy-Discover/
├── lib/
│   ├── seed.js          # 32 mock profiles (deterministic, shuffled)
│   └── db.js            # Storage (Netlify Blobs / local JSON) + publicProfile() privacy filter
├── pages/
│   ├── index.js         # Frontend: tabs, swipe deck, matches, match overlay, reset
│   ├── _app.js          # Loads global CSS
│   └── api/
│       ├── feed.js      # GET  /api/feed
│       ├── swipe.js     # POST /api/swipe
│       ├── matches.js   # GET  /api/matches
│       └── reset.js     # POST /api/reset (demo helper)
├── styles/globals.css   # All styling
├── data/                # Created at runtime when run locally (git-ignored)
└── package.json
```

## API Reference

Each browser sends its own ID in the `x-user-id` header, so every request reads and writes that browser's own data.

### `GET /api/feed`
Returns the profiles the user has not swiped on yet.

```json
[{ "id": 4, "name": "Kabir", "age": 28, "photo": "...", "bio": "...", "place": "IIT Hyderabad", "interests": ["Hiking", "Coffee", "Poetry"] }]
```

### `POST /api/swipe`
Records a like or a pass and says whether it created a match.

Request body:
```json
{ "profileId": 4, "action": "like" }
```

Response:
```json
{ "match": true, "profile": { "id": 4, "name": "Kabir", "...": "..." } }
```

| Case | Result |
|---|---|
| `like` and the profile already liked you | `match: true` and the profile is returned |
| `like` and the profile has not liked you | `match: false`, nothing else is revealed |
| `pass` | `match: false` |
| Profile already swiped on | `{ "match": false, "alreadySwiped": true }` and nothing is recorded again |
| Invalid action | `400` |
| Unknown profile | `404` |

### `GET /api/matches`
Returns the user's mutual matches, newest first.

### `POST /api/reset`
Demo helper. Clears all swipes and matches for that browser and re-seeds the 32 profiles.

## Privacy Design

The browser can only see what the server sends, so the secret is protected on the server:

* The "has liked you" flag (`likesMe`) is **server-only**. `publicProfile()` removes it from every API response.
* `/api/swipe` returns profile details **only** when the swipe creates a real mutual match.
* The seed order is **shuffled**, so the feed order doesn't hint at who liked you.
* Swipes are **idempotent**. A profile can't be swiped twice, so a match can't be probed or announced twice.

## How to Demo

1. Open the live link on your phone, or in a mobile-sized browser window.
2. Tap **↻ Reset** in the header to start with all 32 profiles.
3. Swipe right on a few profiles until the **"It's a match!"** screen appears.
4. Open the **Matches** tab to see your matches.
5. Reload the page. Swiped profiles stay gone and matches are still listed.
6. Swipe through every profile to see the **empty state**, or tap **↻ Reset** at any time to start over.
