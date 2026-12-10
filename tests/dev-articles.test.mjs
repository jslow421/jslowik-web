import assert from "node:assert/strict";
import { test } from "node:test";
import { devArticleSnapshot } from "../data/dev-articles.ts";
import { devFeedUrl, fetchDevArticles } from "../utils/dev-articles.ts";

test("the static snapshot ships verified DEV titles, URLs, and dates", () => {
	assert.ok(devArticleSnapshot.length >= 3);
	assert.ok(devArticleSnapshot.some(({ url }) => url.endsWith("/amazon-codewhisperer-demo-315b")));
	assert.ok(devArticleSnapshot.some(({ title }) => title.startsWith("Trust, but Verify")));
	for (const { title, url, date } of devArticleSnapshot) {
		assert.ok(title.trim());
		assert.match(url, /^https:\/\/dev\.to\/jslow421\/[a-z0-9-]+$/);
		assert.ok(Number.isFinite(Date.parse(date)));
	}
});

test("a successful refresh uses validated DEV posts in most-recent-first order", async ({ mock }) => {
	const posts = [
		{
			title: "Earlier post",
			url: "https://dev.to/jslow421/earlier",
			published_at: "2026-11-17",
			user: { username: "jslow421" },
		},
		{
			title: "Latest post",
			url: "https://dev.to/jslow421/latest",
			published_at: "2026-11-19",
			user: { username: "jslow421" },
		},
		{
			title: "Unrelated post",
			url: "https://dev.to/unrelated/post",
			published_at: "2026-11-20",
			user: { username: "unrelated" },
		},
	];
	const request = mock.method(globalThis, "fetch", async () => Response.json(posts));
	assert.deepEqual(
		(await fetchDevArticles())?.map(({ title }) => title),
		["Latest post", "Earlier post"],
	);
	assert.equal(request.mock.calls[0].arguments[0], devFeedUrl);
});

test("unsuccessful refreshes provide no replacement for the snapshot", async ({ mock }) => {
	const responses = [
		() => Response.json([]),
		() => Response.json([{ title: "Missing article details" }]),
		() => Response.json({ unexpected: "shape" }),
		() => new Response("invalid JSON"),
		() => new Response("backend unavailable", { status: 503 }),
		() => {
			throw new TypeError("network unavailable");
		},
	];
	const request = mock.method(globalThis, "fetch", async () => responses.shift()());
	while (responses.length) assert.equal(await fetchDevArticles(), undefined);
	assert.equal(request.mock.callCount(), 6);
});

test("a stalled refresh is aborted after five seconds", async ({ mock }) => {
	mock.timers.enable({ apis: ["setTimeout"] });
	const request = mock.method(globalThis, "fetch", async (_url, { signal }) => {
		return (
			(new Promise() < Response) >
			((_resolve, reject) => {
				signal.addEventListener("abort", () => reject(signal.reason), { once: true });
			})
		);
	});
	const posts = fetchDevArticles();
	mock.timers.tick(5000);
	assert.equal(await posts, undefined);
	assert.equal(request.mock.callCount(), 1);
});
