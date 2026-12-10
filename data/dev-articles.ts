import type { DevArticle } from "../utils/dev-articles";

// Public posts listed at https://dev.to/jslow421, newest first.
export const devArticleSnapshot: DevArticle[] = [
	{
		title: "Trust, but Verify: How a Team of AI Bots Kept My Experiment Honest",
		url: "https://dev.to/jslow421/trust-but-verify-how-a-team-of-ai-bots-kept-my-experiment-honest-2h5i",
		date: "2026-11-17",
		description: "How independent reviewers caught a misleading finding in an experiment on AI browser testing.",
	},
	{
		title: "Judge Me by My Size, Do You? What Your Viewport Really Costs an AI Tester",
		url: "https://dev.to/jslow421/judge-me-by-my-size-do-you-what-your-viewport-really-costs-an-ai-tester-27hd",
		date: "2026-11-16",
		description: "An experiment measuring how viewport size affects token use and cost in AI browser testing.",
	},
	{
		title: "Amazon CodeWhisperer Demo",
		url: "https://dev.to/jslow421/amazon-codewhisperer-demo-315b",
		date: "2023-05-15",
		description: "A walkthrough of using Amazon CodeWhisperer to write and test a small Rust program.",
	},
];
