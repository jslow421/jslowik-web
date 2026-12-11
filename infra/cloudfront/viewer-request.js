function handler(event) {
	const request = event.request;
	const method = request.method;
	const uri = request.uri;
	const isAssetPath = /^\/(_nuxt|__nuxt_content|img)(\/|$)/.test(uri);
	if ((method !== "GET" && method !== "HEAD") || uri === "/" || isAssetPath) {
		return request;
	}

	if (uri.endsWith("/")) {
		request.uri = uri + "index.html";
	} else if (!uri.slice(uri.lastIndexOf("/") + 1).includes(".")) {
		request.uri = uri + "/index.html";
	}
	return request;
}
