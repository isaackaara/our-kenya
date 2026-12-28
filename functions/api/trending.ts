// Cloudflare Pages Function: GET /api/trending
//
// Trending is switched off (Dec 2026). Its query read the whole pageviews table
// and used up the free D1 daily read limit, which stopped the stats and Hidden Gem
// too. The endpoint stays so that pages still open in a browser get an empty list
// instead of an error. It never touches D1.
//
// To bring it back: restore this file from git history, add TrendingNotes back to
// quartz.layout.ts and the #ok-trending container back to content/index.md.

export const onRequestGet: PagesFunction = async () =>
  new Response(JSON.stringify({ trending: [] }), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=86400",
    },
  })
