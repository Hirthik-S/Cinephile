# 🎬 CineList — Your Personal Film Universe

A cinematic movie watchlist app where you can track watched films and plan what to watch next.

## Features

- 🔐 **Login / Register** — Local accounts with localStorage
- 🔍 **Movie Search** — Powered by TMDB API (real movie data + posters)
- ✅ **Watched List** — Mark movies you've already seen
- 📌 **Plan to Watch** — Save movies for later
- 🔁 **Move to Watched** — Quickly upgrade planned → watched
- 📊 **Stats Dashboard** — See your counts at a glance
- 🎞 **Movie Details** — View poster, overview, rating, release year
- 🔔 **Notifications** — Toast feedback on every action

## Quick Start

```bash
# 1. Clone / download
cd movielist-app

# 2. Install
npm install

# 3. Add your TMDB API key
cp .env.example .env
# Edit .env and add your key from https://www.themoviedb.org/settings/api

# 4. Run locally
npm run dev
```

## Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel
# Follow prompts — add VITE_TMDB_API_KEY as environment variable
```

Or deploy via [vercel.com](https://vercel.com) → Import Git Repo → Add env var.

## Deploy to Netlify

```bash
npm run build
# Drag the `dist/` folder to https://app.netlify.com/drop
# Or: netlify deploy --prod --dir=dist
```

Add `VITE_TMDB_API_KEY` in Netlify → Site Settings → Environment Variables.

## Deploy to GitHub Pages

```bash
# In vite.config.js, add: base: '/your-repo-name/'
npm run build
npm install -g gh-pages
gh-pages -d dist
```

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_TMDB_API_KEY` | Your TMDB API key (free at themoviedb.org) |

> **Note:** A fallback public key is included for demo purposes but may have rate limits. Get your own free key at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

## Tech Stack

- **React 18** + Vite
- **TMDB API** for movie data
- **localStorage** for user data & lists
- **Pure CSS** with CSS Variables (no UI library)
- **Google Fonts** — Playfair Display + DM Sans
