<template>
	<article class="reading-page">
		<header class="page-header">
			<h1 class="page-title">About me</h1>
		</header>
		<ContentRenderer v-if="page" :value="page" class="prose site-prose" />
	</article>
</template>

<script setup lang="ts">
const { data: page } = await useAsyncData("about-content", () => queryCollection("content").path("/about").first());

usePageSeo({
	title: () => page.value?.title ?? "About | John Slowik",
	description: () => page.value?.description,
});
</script>
