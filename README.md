# Obscuratea Links

All of Obscuratea's links in one place: Twitch, YouTube, TikTok, Instagram, X, Throne, Ko-fi, Patreon and GitHub.

**Live site:** https://links.8bin.net

## What's here

The whole site is one page: `public/index.html`. No build step, no framework.

## How to publish

`deploy.sh` sends the `public/` folder to Cloudflare Pages (project `links-8bin`).

1. Log in to Cloudflare once: `npx wrangler login`
2. Run `./deploy.sh`

The site updates at links.8bin.net a moment later.

## See also

- My projects: https://projects.8bin.net
