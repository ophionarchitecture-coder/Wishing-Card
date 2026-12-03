# A Card For You

A reusable, **single-file, self-contained** greeting card. No framework, no build, no external assets, no tracking.

Open `index.html` (or `card.html`) in any browser. Once hosted, share a generated link.

## Features
- **Sender builder**: pick an occasion, edit anything, answer a few questions.
- **No sender date question** — the date is **auto-generated** ("on …").
- **Occasions**: my crush / just because, birthday, anniversary, date night, congratulations, thank you, get well, thinking of you.
- **Recipient pre-card wizard**: after the sender shares it, **one question at a time, before the main card**, **not always just three** — count varies by occasion. **Date night** asks: when free **(date + time)** → where → one more → then the card.
- **After the card, answers aren't displayed** (stays beautiful).
- **Auto message sender back on WhatsApp**: recipient answers are prefilled into a `wa.me` link to **your number** (see honesty note).
- **No button**: **off by default**, **always shows**, **not clickable when off**, **always runs/dodges** (can't touch; reduced-motion safe); **sender-only toggle makes it clickable**. No "Reset question"/tip text on the card.
- **Best background** per occasion (generated, contrast-safe); optional custom background image (URL or upload).
- **Generate link**: `#c=` shareable link + **standalone `.html`** download; recipient view; `#r=` reply link.
- **Beautiful + responsive + accessible** (WCAG AA contrast checked; reduced-motion; print; works offline once loaded).

## Hosting on GitHub + Render

### 1. Create the GitHub repo
1. On GitHub, **New repository** (empty; no README/license to avoid conflicts). Note its name.
2. In this folder:

```bash
git init
git add .
git commit -m "Greeting card"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

(Or use the GitHub CLI `gh repo create <repo> --source=. --public --push` if you have it.)

### 2. Deploy on Render
**Option A — `render.yaml` (Blueprint, recommended):**
1. Render dashboard → **New +** → **Blueprint**.
2. Connect your GitHub repo. Render reads `render.yaml` → creates a **Static Site**.
3. **Apply.** Your card is served at `https://<name>.onrender.com` (root `index.html`).

**Option B — manual:**
1. Render dashboard → **New +** → **Static Site** → connect repo.
2. **Build Command:** *(empty)*. **Publish Directory:** `.`.
3. Add **Rewrite** rule `/* → /index.html`. Deploy.

### 3. Use a stable URL (so links “work always”)
- Card: `https://<name>.onrender.com/`
- When generating links, set **Link base** to `https://<name>.onrender.com/` (or `…/index.html`) → `…#c=…` share links work for recipients.
- **WhatsApp** number: your full number with country code, digits only (e.g. `15551234567`).

Render auto-redeploys on `git push`. Free tier serves static sites. (GitHub Pages also works: Settings → Pages → deploy `main`, add `.nojekyll`; note GitHub Pages base path.)

## WhatsApp honesty note
A static page **cannot silently send** a WhatsApp message. `wa.me/<number>?text=…` **opens WhatsApp prefilled**; **recipient must tap Send**. You **can't** set the sender's *from* number in `wa.me`; `wa.me/<your-number>` sends **to** you. **Nothing is uploaded** by the card. **"Works always"** needs reliable hosting (this repo + Render) **and**, for true automatic delivery, a backend + **WhatsApp Business API** (approved number, templates, opt-in) — not possible from a static page.

## Background honesty note
No external image service is used (offline-safe). "Best background" = generated per-occasion accents + a readable overlay; custom image must be a **reachable URL** (or uploaded for local/standalone use; `#c=` links prefer a hosted image URL; large uploads make big links).

## Files
- `index.html` / `card.html` — the app (identical copies)
- `render.yaml` — Render Blueprint
- `.nojekyll` — GitHub Pages
- `.gitignore`, `README.md`
