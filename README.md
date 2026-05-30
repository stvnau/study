# STVN — The Personal Development Daily

A private training platform styled like a broadsheet newspaper. Eight disciplines —
Sales, Confidence, Debating, Articulation, History, Fitness, Leadership, Psychology —
each a **live conversation** with a mentor powered by the Claude API. Mentors include
history's greatest minds (Marcus Aurelius, Churchill, Lincoln, Sun Tzu, Socrates,
Franklin, Feynman, and more), each teaching in their own voice, plus a modern coach.

Modes per discipline: **Lesson**, **Roleplay**, **Spar**, **Feedback**, **Daily practice**.

> Lessons are an educational AI simulation of historical figures, not the real people.
> Not medical, legal, or therapeutic advice.

---

## Run it locally

Requires Node 18+.

```bash
cd stvn-app
npm install
cp .env.example .env        # then edit .env
npm start                   # http://localhost:3000
```

Edit `.env`:

| Variable | Required | Notes |
|----------|----------|-------|
| `ANTHROPIC_API_KEY` | **Yes** | From https://console.anthropic.com |
| `ANTHROPIC_MODEL` | No | Default `claude-sonnet-4-6`. Set to a model your key can access. |
| `APP_PASSWORD` | Recommended | The single shared password to enter the app. Blank = open to anyone. |
| `SESSION_SECRET` | Recommended | Long random string used to sign the login cookie. |
| `MAX_TOKENS` | No | Default `1200`. Caps reply length / cost. |
| `PORT` | No | Default `3000` (Railway sets this automatically). |

---

## Deploy: GitHub → Railway

### 1. Push to GitHub

From inside `stvn-app/`:

```bash
git init
git add .
git commit -m "STVN training platform"
git branch -M main
git remote add origin https://github.com/<you>/stvn.git
git push -u origin main
```

(`.gitignore` already excludes `node_modules/` and `.env`, so your key is never committed.)

### 2. Deploy on Railway

1. Go to **railway.app → New Project → Deploy from GitHub repo** and pick this repo.
2. Railway auto-detects Node (Nixpacks) and runs `npm start`. No build step needed.
3. Open the service's **Variables** tab and add:
   - `ANTHROPIC_API_KEY` = your key
   - `APP_PASSWORD` = a password only you know
   - `SESSION_SECRET` = a long random string
   - `ANTHROPIC_MODEL` = `claude-sonnet-4-6` (or your preferred model)
4. Under **Settings → Networking**, click **Generate Domain** to get a public URL.
5. Visit the URL, enter your password, and start training.

Health check is at `/healthz` (already configured in `railway.json`).

---

## How it's built

```
stvn-app/
├── server.js              Express app: auth gate + static + streaming Claude proxy
├── lib/
│   ├── auth.js            Single-password gate via signed cookie (HMAC)
│   ├── personas.js        Mentor roster + each figure's teaching "voice"
│   ├── areas.js           8 disciplines, 5 training modes, starter scenarios
│   └── prompts.js         Fuses mentor + discipline + mode into a system prompt
└── public/
    ├── css/wsj.css        Editorial (WSJ-inspired) design system
    ├── index.html         Front page
    ├── area.html          The studio (chat) — one page serves all disciplines
    ├── mentors.html       The faculty
    ├── login.html         Password gate
    └── js/                common.js · hub.js · area.js
```

The browser never sees your API key — all Claude calls go through `POST /api/chat`,
which streams responses back over Server-Sent Events.

---

## Make it yours

- **Add a mentor:** add an entry to `MENTORS` in `lib/personas.js` (set its `domains`).
- **Add/edit a discipline:** edit `AREAS` in `lib/areas.js` (name, dek, starters, context).
- **Change a mentor's behaviour:** edit its `voice`. Tune global rules in `lib/prompts.js`.
- **Restyle:** the look lives entirely in `public/css/wsj.css` (colors, fonts, layout).
- **Progress tracking:** session counts are stored in your browser's `localStorage`.
```
