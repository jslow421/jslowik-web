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

		<section class="featured-writing" aria-labelledby="featured-title">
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
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData("home-content", () => queryCollection("content").path("/").first());

usePageSeo({
	title: () => page.value?.title ?? "John Slowik",
	description: () => page.value?.description,
});
</script>
