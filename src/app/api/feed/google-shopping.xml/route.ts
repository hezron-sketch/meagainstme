import { prisma } from "@/lib/prisma";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Google Merchant Center product feed (RSS 2.0 + g: namespace). Submit this
// URL directly in Merchant Center once you're ready for Google Shopping.
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  const items = products
    .map((product) => {
      const link = `${origin}/shop/${product.slug}`;
      const availability = product.stock > 0 ? "in stock" : "out of stock";
      return `
    <item>
      <g:id>${escapeXml(product.id)}</g:id>
      <title>${escapeXml(product.name)}</title>
      <description>${escapeXml(product.description)}</description>
      <link>${link}</link>
      <g:image_link>${escapeXml(product.images[0] ?? "")}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${product.price}.00 KES</g:price>
      <g:brand>Lolim</g:brand>
      <g:identifier_exists>false</g:identifier_exists>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Lolim</title>
    <link>${origin}</link>
    <description>Lolim electronics, sourced and shipped without the markup.</description>${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
