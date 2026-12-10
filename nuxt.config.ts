export default defineNuxtConfig({
	compatibilityDate: "2025-12-18",
	ssr: true,
	modules: ["@nuxt/content"],
	content: {
		build: {
			markdown: {
				rehypePlugins: {
					"rehype-external-links": {
						options: { target: "_blank", rel: ["nofollow", "noopener"] },
					},
				},
			},
		},
		experimental: { sqliteConnector: "native" },
	},
	routeRules: {
		"/sitemap.xml": { prerender: true },
		"/robots.txt": { prerender: true },
		"/blog/2023-05-24-the-tech": {
			prerender: true,
			redirect: { to: "/blog", statusCode: 301 },
		},
		"/blog/2023-04-19-amazon-codewhisperer": {
			prerender: true,
			redirect: { to: "https://dev.to/jslow421/amazon-codewhisperer-demo-315b", statusCode: 301 },
		},
	},
	css: ["~/assets/css/main.scss"],
	postcss: {
		plugins: {
			tailwindcss: {},
			autoprefixer: {},
		},
	},
});
