<template>
	<article class="reading-page resume-page">
		<header class="page-header resume-header">
			<div>
				<h1 class="page-title">John Slowik</h1>
				<p class="page-intro resume-role">Cloud Software Architect</p>
				<ul class="resume-links">
					<li><a href="https://www.jslowik.com/" class="text-link">www.jslowik.com</a></li>
					<li><a href="https://www.linkedin.com/in/jslowik" class="text-link">linkedin.com/in/jslowik</a></li>
					<li><a href="https://github.com/jslow421" class="text-link">github.com/jslow421</a></li>
				</ul>
			</div>
			<button type="button" class="text-link resume-print" @click="printResume">Print / Save as PDF</button>
		</header>
		<ContentRenderer v-if="page" :value="page" class="prose site-prose resume-content" />
	</article>
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData("resume-content", () => queryCollection("content").path("/resume").first());

function printResume() {
	window.print();
}

usePageSeo({
	title: () => page.value?.title ?? "Résumé | John Slowik",
	description: () => page.value?.description,
});
</script>
