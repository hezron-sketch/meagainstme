/** @type {import('next').NextConfig} */
const nextConfig = {
  // ponytail: no ESLint config exists in this repo (pre-existing gap, not
  // from this change) — without this, `next build` blocks on an interactive
  // "configure ESLint?" prompt. Add a real eslint config if lint-on-build is wanted.
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // Product images come from arbitrary scraped/supplier domains via CSV
    // import — can't allowlist hostnames we don't know in advance, and a
    // "**" wildcard would turn our own server into an open fetch proxy for
    // whatever URL a CSV row points at. Skipping Next's optimizer avoids
    // both: images load directly from their source, no server-side proxying.
    unoptimized: true,
  },
};

export default nextConfig;
