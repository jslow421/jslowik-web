<template>
	<footer class="site-footer">
		<div class="site-shell site-footer-inner">
			<p>&copy; {{ currentYear }} John Slowik</p>
			<nav aria-label="Social profiles" class="footer-nav">
				<a href="https://www.linkedin.com/in/jslowik" target="_blank" rel="noopener">LinkedIn</a>
				<a href="https://github.com/jslow421" target="_blank" rel="noopener">GitHub</a>
				<a href="https://x.com/jslow421" target="_blank" rel="noopener">X</a>
				<a href="https://bsky.app/profile/jslowik.dev" target="_blank" rel="me noopener">Bluesky</a>
			</nav>
		</div>
	</footer>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>
