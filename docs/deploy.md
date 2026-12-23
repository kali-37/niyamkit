# Put it online with Cloudflare

One Worker serves the calculator page and the API. The free plan is enough to start: static pages
are free, and the API may answer 100,000 requests a day.

## Try it on your own computer

```sh
pnpm install
pnpm build
pnpm --filter @niyamkit/api dev
```

Open <http://localhost:8787>.

## Deploy it by hand

1. Make a free account at [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Sign in from the terminal: `pnpm --filter @niyamkit/api exec wrangler login`
3. Change `name` in `apps/api/wrangler.jsonc` if you want another address.
4. Deploy: `pnpm build && pnpm --filter @niyamkit/api exec wrangler deploy`

Wrangler prints the address, which ends in `workers.dev`.

For search engines, build with your public address, for example
`VITE_SITE=https://tax.example.com pnpm build`. The page then gets links to its English and Nepali
versions, and the site gets `robots.txt` and `sitemap.xml`. Without it there are none.

## Deploy it from GitHub

The workflow **Deploy** runs only when you start it by hand.

1. In Cloudflare, make an API token with the template **Edit Cloudflare Workers**, for one account.
2. In the repository, make an environment `production` with yourself as required reviewer.
3. Add the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to that environment.

## Before you tell people about it

- Check that the disclaimer shows next to a result.
- Ask a Nepali tax professional to check at least the income tax.
- The limit of 60 requests a minute counts per address and location. Many people in Nepal share an
  address, so watch for answers with status 429.
