<template>
	<div>
		<section class="home-hero" aria-labelledby="home-title">
			<div>
				<h1 id="home-title" class="page-title hero-title">
					Cloud software<br class="hidden sm:block" />
					built on <span>AWS.</span>
				</h1>
				<ContentRenderer v-if="page" :value="page" class="page-intro hero-intro" />
				<div class="hero-actions">
					<NuxtLink to="/resume" class="primary-action">View résumé</NuxtLink>
					<a href="https://www.linkedin.com/in/jslowik" target="_blank" rel="noopener" class="text-link">
						Find me on LinkedIn <span aria-hidden="true">↗</span>
					</a>
				</div>
			</div>
			<div class="hero-portrait">
				<img src="/img/me.png" alt="Illustrated avatar of John behind a laptop" width="420" height="420" />
			</div>
		</section>

		<section class="selected-work" aria-labelledby="work-title">
			<h2 id="work-title" class="section-title">Selected work</h2>
			<div class="work-grid">
				<article class="work-card">
					<p class="work-meta">Side project</p>
					<h3>SpaceBits</h3>
					<p>
						A spaceflight dashboard for near-Earth objects, people in space, and upcoming launches. A Rust
						Lambda pulls NASA’s near-Earth object data, AWS CDK defines the infrastructure, and Next.js
						powers the frontend.
					</p>
					<a href="https://www.spacebits.net/" target="_blank" rel="noopener" class="text-link">
						Visit SpaceBits <span aria-hidden="true">↗</span>
					</a>
				</article>
				<article class="work-card">
					<p class="work-meta">Writing on DEV Community</p>
					<h3>Trust, but Verify</h3>
					<p>
						How independent AI reviewers caught a misleading result about screen size in my browser testing
						experiment.
					</p>
					<a
						href="https://dev.to/jslow421/trust-but-verify-how-a-team-of-ai-bots-kept-my-experiment-honest-2h5i"
						target="_blank"
						rel="noopener"
						class="text-link"
					>
						Read the article on DEV <span aria-hidden="true">↗</span>
					</a>
				</article>
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData("home-content", () => queryCollection("content").path("/").first());

useSeoMeta({
	title: () => page.value?.title ?? "John Slowik",
	description: () => page.value?.description,
});
</script>
