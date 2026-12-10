// server/routes/llms.txt.get.ts
// llms.txt convention (llmstxt.org): a markdown index at /llms.txt that LLM
// agents read first to understand what a site is and where content lives.
// TODO(launch): replace this stub with the real page inventory (see inc-solo
// for a DB-driven version). Sitemap for crawlers lives at /sitemap.xml.
export default defineEventHandler((event) => {
  const body = `# TODO(launch): site name

> TODO(launch): one-paragraph site description for LLM agents.

## Pages

- [Home](/): TODO(launch): what this page covers.
- [Privacy](/privacy): privacy policy.
- [Terms](/terms): terms of use.

## Notes for agents

- Sitemap: /sitemap.xml lists all indexable pages.
- Private areas (/dashboard, /auth, /admin) are not listed and must not be crawled.
`

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=86400')
  return body
})
