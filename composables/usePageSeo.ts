import type { MaybeRefOrGetter } from "vue";
import { siteOrigin } from "~/utils/site";

type PageSeo = {
	title: MaybeRefOrGetter<string>;
	description: MaybeRefOrGetter<string | undefined>;
};

const socialImage = `${siteOrigin}/img/social-preview.png`;
const socialImageAlt = "John Slowik, AWS Cloud Software Architect, beside an illustrated avatar at a laptop.";

export function usePageSeo({ title, description }: PageSeo) {
	const route = useRoute();
	const canonical = computed(() => `${siteOrigin}${route.path.replace(/\/+$/, "") || "/"}`);

	useHead({ link: [{ rel: "canonical", href: canonical }] });
	useSeoMeta({
		title,
		description,
		ogType: "website",
		ogSiteName: "John Slowik",
		ogTitle: title,
		ogDescription: description,
		ogUrl: canonical,
		ogImage: socialImage,
		ogImageType: "image/png",
		ogImageWidth: 1200,
		ogImageHeight: 630,
		ogImageAlt: socialImageAlt,
		twitterCard: "summary_large_image",
		twitterTitle: title,
		twitterDescription: description,
		twitterImage: socialImage,
		twitterImageAlt: socialImageAlt,
	});
}
