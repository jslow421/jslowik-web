<template>
	<div class="site">
		<a href="#main-content" class="skip-link">Skip to content</a>
		<Navbar />
		<main id="main-content" class="site-shell site-main" tabindex="-1">
			<NuxtPage />
		</main>
		<Footer />
	</div>
</template>

<script setup lang="ts">
import Navbar from "~/components/navbar.vue";
import Footer from "~/components/footer.vue";

useHead({
	htmlAttrs: { lang: "en" },
	meta: [{ name: "theme-color", content: "#10141c" }],
});
</script>
