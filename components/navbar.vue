<template>
	<header class="site-header">
		<div class="site-shell site-header-inner">
			<NuxtLink to="/" class="site-name">John Slowik</NuxtLink>
			<nav aria-label="Main navigation" class="site-nav">
				<NuxtLink v-for="item in navigation" :key="item.to" :to="item.to" active-class="is-current">
					{{ item.label }}
				</NuxtLink>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
const navigation = [
	{ label: "Home", to: "/" },
	{ label: "Resume", to: "/resume" },
	{ label: "Blog", to: "/blog" },
	{ label: "About", to: "/about" },
];
</script>
