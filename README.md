# Obscuratea Links

All of Obscuratea's links in one place: Twitch, YouTube, TikTok, Instagram, X, Throne, Ko-fi, Patreon and GitHub.

**Live site:** https://links.8bin.net

## What's here

The whole site is one page: `public/index.html`, plus `wave.js` for the moving glass tiles under the links and `hover.js` for the light under the pointer. No build step, no framework. It shares its look, yesUI (dark glass, violet to pink), with [8bin.net](https://8bin.net).

## How to publish

Pushing to `main` publishes it. `deploy.sh` does the same by hand: it sends the `public/` folder to Cloudflare Pages (project `links-8bin`).

1. Log in to Cloudflare once: `npx wrangler login`
2. Run `./deploy.sh`

The site updates at links.8bin.net a moment later.

## See also

- My projects: https://projects.8bin.net
