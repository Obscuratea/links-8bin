#!/bin/sh
# Publish public/ to links.8bin.net (Cloudflare Pages project links-8bin).
# Needs `npx wrangler login` once.
cd "$(dirname "$0")" && npx -y wrangler pages deploy public --project-name links-8bin --branch main
