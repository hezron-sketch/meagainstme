/** @type {import('next').NextConfig} */
const nextConfig = {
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
