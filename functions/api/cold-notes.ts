// Cloudflare Pages Function: GET /api/cold-notes
// Returns slugs with fewer than 5 total pageviews (for Hidden Gem feature)

import { isBot } from "../../lib/bot"

interface Env {
  LISTENS_DB: D1Database
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=3600, s-maxage=86400", // browser 1 hour, edge 1 day
  }

  if (!env.LISTENS_DB) {
    return new Response(JSON.stringify({ cold: [] }), { status: 503, headers })
  }

  // This query has to read every pageview, so it must run rarely. Crawlers get an
  // empty list, and everyone else shares one result per data centre per day.
  if (isBot(request)) {
    return new Response(JSON.stringify({ cold: [] }), { headers })
  }

  const cache = caches.default
  const cacheKey = new Request(new URL("/api/cold-notes", request.url).toString())

  const cached = await cache.match(cacheKey)
  if (cached) return cached

  // Return slugs that have been viewed but fewer than 5 times
  const result = await env.LISTENS_DB.prepare(
    `SELECT slug, COUNT(*) as views
     FROM pageviews
     GROUP BY slug
     HAVING views < 5
     ORDER BY RANDOM()
     LIMIT 100`,
  ).all()

  const response = new Response(JSON.stringify({ cold: result.results }), { headers })
  context.waitUntil(cache.put(cacheKey, response.clone()))
  return response
}
