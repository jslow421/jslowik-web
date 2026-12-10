<template>
	<div>
		<header class="page-header">
			<h1 class="page-title">Blog</h1>
			<p class="page-intro mt-4">Writing about AWS, software, and side projects.</p>
			<a :href="devProfileUrl" target="_blank" rel="noopener" class="text-link mt-4"
				>Read my posts on DEV Community</a
			>
		</header>

		<div class="article-list">
			<article v-for="article in articles" :key="article.url" class="article-row">
				<img
					v-if="article.imageUrl"
					:src="article.imageUrl"
					alt=""
					width="240"
					height="140"
					decoding="async"
					referrerpolicy="no-referrer"
					class="article-image"
				/>
				<div>
					<time :datetime="article.date" class="work-meta">
						{{ dateFormat.format(new Date(article.date)) }}
					</time>
					<h2>
						<a :href="article.url" target="_blank" rel="noopener">{{ article.title }}</a>
					</h2>
					<p v-if="article.description">{{ article.description }}</p>
				</div>
			</article>
		</div>
	</div>
</template>

<script setup lang="ts">
import { devArticleSnapshot } from "../../data/dev-articles";
import { devProfileUrl, fetchDevArticles } from "../../utils/dev-articles";

const articles = shallowRef(devArticleSnapshot);

onMounted(async () => {
	const posts = await fetchDevArticles();
	if (posts) articles.value = posts;
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
	dateStyle: "long",
	timeZone: "UTC",
});

usePageSeo({
	title: "Blog | John Slowik",
	description: "John Slowik’s writing about AWS, software, and side projects.",
});
</script>
