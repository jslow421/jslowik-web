const devOrigin = "https://dev.to";
const devUsername = "jslow421";

export const devProfileUrl = `${devOrigin}/${devUsername}`;
export const devFeedUrl = `${devOrigin}/api/articles?username=${devUsername}&per_page=30`;

export type DevArticle = {
	url: string;
	title: string;
	date: string;
	description?: string;
	imageUrl?: string;
};

function httpsUrl(value: unknown): URL | undefined {
	if (typeof value !== "string") return;

	try {
		const url = new URL(value);
		if (url.protocol === "https:" && !url.username && !url.password) return url;
	} catch {
		return;
	}
}

function articleUrl(value: unknown): string | undefined {
	const url = httpsUrl(value);
	if (url?.origin !== devOrigin || !/^\/[a-z0-9_-]+\/[a-z0-9-]+$/.test(url.pathname)) return;
	return `${url.origin}${url.pathname}`;
}

function coverUrl(value: unknown): string | undefined {
	const url = httpsUrl(value);
	if (url && !url.port && /^(media\d*\.dev\.to|dev-to-uploads\.s3\.amazonaws\.com)$/.test(url.hostname)) {
		return url.href;
	}
}

export function parseDevArticles(feed: unknown): DevArticle[] | undefined {
	if (!Array.isArray(feed)) return;

	const articles = new Map<string, DevArticle>();
	for (const entry of feed as unknown[]) {
		if (!entry || typeof entry !== "object") continue;

		const row = entry as Record<string, unknown>;
		const user = row.user;
		if (!user || typeof user !== "object" || !("username" in user) || user.username !== devUsername) continue;

		const url = articleUrl(row.url);
		const title = typeof row.title === "string" ? row.title.trim() : "";
		const date = row.published_at;
		if (!url || !title || typeof date !== "string" || !Number.isFinite(Date.parse(date)) || articles.has(url)) {
			continue;
		}

		articles.set(url, {
			url,
			title,
			date,
			description: typeof row.description === "string" ? row.description.trim() : undefined,
			imageUrl: coverUrl(row.cover_image),
		});
	}

	return [...articles.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export async function fetchDevArticles(): Promise<DevArticle[] | undefined> {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 5000);

	try {
		const response = await fetch(devFeedUrl, {
			headers: { Accept: "application/vnd.forem.api-v1+json" },
			signal: controller.signal,
		});
		const posts = response.ok ? parseDevArticles(await response.json()) : undefined;
		if (posts?.length) return posts;
	} catch {
		// Keep the static article list if the live feed is unavailable.
	} finally {
		clearTimeout(timeout);
	}
}
