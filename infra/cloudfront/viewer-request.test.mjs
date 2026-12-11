import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("./viewer-request.js", import.meta.url), "utf8");
const handler = runInNewContext(`${source}\nhandler;`);

for (const [method, uri, expected] of [
	["GET", "/about", "/about/index.html"],
	["GET", "/blog/", "/blog/index.html"],
	["HEAD", "/resume", "/resume/index.html"],
	["GET", "/blog/2023-05-24-the-tech", "/blog/2023-05-24-the-tech/index.html"],
	["GET", "/docs/v1.0/start", "/docs/v1.0/start/index.html"],
	["GET", "/", "/"],
	["GET", "/blog/_payload.json", "/blog/_payload.json"],
	["GET", "/robots.txt", "/robots.txt"],
	["GET", "/404.html", "/404.html"],
	["GET", "/_nuxt/chunk.js", "/_nuxt/chunk.js"],
	["GET", "/__nuxt_content/chunk", "/__nuxt_content/chunk"],
	["GET", "/img/asset", "/img/asset"],
	["OPTIONS", "/blog", "/blog"],
]) {
	test(`${method} ${uri} uses ${expected}`, () => {
		const querystring = { ref: { value: "newsletter" } };
		const request = { method, uri, querystring };
		assert.deepEqual(handler({ request }), { method, uri: expected, querystring });
	});
}
