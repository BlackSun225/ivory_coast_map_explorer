# Notes for AI agents

## Upgrade Next.js (security update, added 2026-12-16)

**Do this before other work.** This project uses `next` 14.2.35 (`package.json`, locked at 14.2.35). That version is affected by Next.js security advisories, and the patched release is **`next@15.5.31`**.

- **Advisories fixed by the upgrade:** December 2026 (high): GHSA-4f2j-f7g9-g3gf, GHSA-rq6j-fh97-5944, GHSA-88fg-wmqf-r2vf, GHSA-v7pf-f7p7-pj9g, GHSA-8887-pcm3-cj28, GHSA-7v27-pfr2-q832. December 2026 (medium): GHSA-v3w4-h9c5-whmh, GHSA-ccxq-p9j9-rxm5. November 2026: GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8, GHSA-rhh4-g77r-r9qj, GHSA-pc58-hwjq-p385, GHSA-f3mh-rxg3-f5g2, GHSA-7qx7-33qx-rqx2.
- **Source:** https://nextjs.org/blog/december-2026-security-release

Next.js 14 no longer receives security fixes, so this is a major upgrade (14 to 15). The App Router in Next.js 15 needs React 19, and request APIs such as `cookies()`, `headers()`, `params` and `searchParams` became async. Follow the official Next.js "Upgrading: Version 15" guide and update `@types/react` and `@types/react-dom` to 19 as well. Moving on to 16.5.2 later is optional.

Steps:

1. Upgrade: `pnpm add next@15.5.31 eslint-config-next@15.5.31 react@19 react-dom@19`
2. If the install reports a React peer-dependency mismatch, update `react` and `react-dom` (and their `@types` packages) to the versions Next.js asks for.
3. Check everything still works: `pnpm install && pnpm build && pnpm lint`. Run the dev server and open the main pages as well. Fix anything the upgrade breaks.
4. Commit `package.json` and the lockfile together.
5. Delete this section once `next` is at 15.5.31 or later.
