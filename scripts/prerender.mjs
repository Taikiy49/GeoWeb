import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { canonicalOrigin, getPageSeo, offices, publicPaths, render } from "../node_modules/.cache/geolabs-prerender/prerender.js";

const template = await readFile("dist/index.html", "utf8");
const escape = (text) => text.replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": canonicalOrigin + "/#organization",
  name: "Geolabs, Inc.",
  url: canonicalOrigin,
  logo: canonicalOrigin + "/brand/geolabs-g.png",
  foundingDate: "1975",
  sameAs: ["https://www.linkedin.com/company/10666064/"],
  email: offices[0].email,
  telephone: "+18088415064",
  address: {
    "@type": "PostalAddress",
    streetAddress: offices[0].address,
    addressLocality: offices[0].city,
    addressRegion: "HI",
    postalCode: "96797",
    addressCountry: "US",
  },
};

for (const path of [...publicPaths, "/404"]) {
  const seo = getPageSeo(path);
  const title = `${seo?.title ?? "Page not found"} | Geolabs, Inc.`;
  const url = canonicalOrigin + path;
  const description = seo?.description ?? "Explore Geolabs’ geotechnical engineering services and projects.";
  const metadata = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${escape(canonicalOrigin + (seo?.image ?? "/brand/geolabs-50th-anniversary.png"))}">`,
    ...(seo ? [`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`] : ['<meta name="robots" content="noindex, nofollow">']),
    ...(path === "/" ? [
      '<meta name="google-site-verification" content="6VCv1ccKAnRJvwNVgmabR8KgtGZXonfhJf4YuWZ7PYw">',
      `<script type="application/ld+json">${JSON.stringify(organization).replace(/</g, "\\u003c")}</script>`] : []),
  ].join("\n");
  const file = path === "/" ? "dist/index.html" : `dist${path}.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, template.replace(/<title>[^<]*<\/title>/, () => metadata)
    .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`));
}

// Drafts and the held service still use the client router.
await writeFile("dist/app-shell.html", template.replace("</head>", '<meta name="robots" content="noindex, nofollow"></head>'));
await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + publicPaths.map(path => `  <url><loc>${canonicalOrigin}${path}</loc></url>`).join("\n") + "\n</urlset>\n");
console.log(`Prerendered ${publicPaths.length} public pages and the 404 page.`);
