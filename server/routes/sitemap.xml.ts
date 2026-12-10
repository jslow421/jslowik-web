import { siteOrigin, sitePages } from "../../utils/site";

export default defineEventHandler((event) => {
	setResponseHeader(event, "content-type", "application/xml; charset=utf-8");
	const entries = sitePages.map((path) => `  <url><loc>${siteOrigin}${path}</loc></url>`).join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
});
