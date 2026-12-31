<template>
	<div>
		<section class="home-hero" aria-labelledby="home-title">
			<div>
				<h1 id="home-title" class="page-title hero-title">
					I design and ship<br class="hidden sm:block" />
					cloud and AI systems on <span>AWS.</span>
				</h1>
				<ContentRenderer v-if="page" :value="page" class="page-intro hero-intro" />
				<div class="hero-actions">
					<NuxtLink to="/resume" class="primary-action">View résumé</NuxtLink>
					<a href="https://www.linkedin.com/in/jslowik" target="_blank" rel="noopener" class="text-link">
						Connect on LinkedIn <span aria-hidden="true">↗</span>
					</a>
				</div>
			</div>
			<div class="hero-portrait">
				<img src="/img/me.png" alt="Illustrated avatar of John behind a laptop" width="420" height="420" />
			</div>
		</section>

		<div class="featured-grid">
			<section class="featured-card" aria-labelledby="spacebits-title">
				<p class="work-meta">Side project</p>
				<h2 id="spacebits-title">SpaceBits</h2>
				<p class="featured-summary">
					A dashboard for tracking rocket launches, finding your next chance to see the International Space
					Station, and checking space weather and aurora forecasts.
				</p>
				<a href="https://www.spacebits.net/" target="_blank" rel="noopener" class="text-link">
					Visit SpaceBits <span aria-hidden="true">↗</span>
				</a>
			</section>

			<section class="featured-card" aria-labelledby="featured-title">
				<p class="work-meta">Featured writing</p>
				<h2 id="featured-title">Trust, but Verify</h2>
				<p class="featured-summary">
					I almost published the wrong number. Here’s how an independent AI reviewer helped trace a surprising
					browser-testing result to a Chrome autofill popup.
				</p>
				<a
					href="https://dev.to/jslow421/trust-but-verify-how-a-team-of-ai-bots-kept-my-experiment-honest-2h5i"
					target="_blank"
					rel="noopener"
					class="text-link"
				>
					Read the article on DEV <span aria-hidden="true">↗</span>
				</a>
			</section>
		</div>
	</div>
</template>

<script setup lang="ts">
import { siteOrigin } from "~/utils/site";

const person = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: "John Slowik",
	url: `${siteOrigin}/`,
	image: `${siteOrigin}/img/me.png`,
	jobTitle: "Cloud Software Architect",
	worksFor: { "@type": "Organization", name: "Caylent" },
	address: { "@type": "PostalAddress", addressRegion: "WI", addressCountry: "US" },
	knowsAbout: ["Amazon Web Services", "Serverless architecture", "Amazon Bedrock", "AWS CDK", "Claude", "Applied AI"],
	hasCredential: [
		"Claude Certified Architect – Professional",
		"Claude Certified Architect – Foundations",
		"Claude Certified Developer – Foundations",
		"Claude Certified Associate – Foundations",
	].map((name) => ({
		"@type": "EducationalOccupationalCredential",
		name,
		credentialCategory: "certification",
		recognizedBy: { "@type": "Organization", name: "Anthropic" },
	})),
	sameAs: [
		"https://www.linkedin.com/in/jslowik",
		"https://github.com/jslow421",
		"https://x.com/jslow421",
		"https://bsky.app/profile/jslowik.dev",
		"https://dev.to/jslow421",
	],
};

useHead({
	script: [{ type: "application/ld+json", innerHTML: JSON.stringify(person) }],
});

const { data: page } = await useAsyncData("home-content", () => queryCollection("content").path("/").first());

usePageSeo({
	title: () => page.value?.title ?? "John Slowik",
	description: () => page.value?.description,
});
</script>
