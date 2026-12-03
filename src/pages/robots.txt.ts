import type { APIRoute } from "astro";

/**
 * Generated rather than static, so a preview deployment is never indexed and
 * production always is. Indexing policy has to match the environment, and a
 * checked-in robots.txt cannot do that.
 */
export const GET: APIRoute = ({ site }) => {
  const isProduction = import.meta.env.DEPLOY_ENV === "production";
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  const sitemap = new URL(`${base}/sitemap-index.xml`, site ?? "https://portvirtuallab.github.io");

  const body = isProduction
    ? `# SDG Airlines — Port Virtual Lab air cargo training simulation\nUser-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`
    : `# Preview build — not for indexing\nUser-agent: *\nDisallow: /\n`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
