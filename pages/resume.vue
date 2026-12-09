<template>
	<article class="reading-page">
		<header class="page-header">
			<h1 class="page-title">Résumé</h1>
		</header>
		<ContentRenderer v-if="page" :value="page" class="prose site-prose resume-content" />
	</article>
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData("resume-content", () => queryCollection("content").path("/resume").first());

useSeoMeta({
	title: () => page.value?.title ?? "Résumé | John Slowik",
	description: () => page.value?.description,
});
</script>
