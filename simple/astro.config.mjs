// @ts-check
// The simple view: every container and summary of the content tree as a plain HTML page,
// with Starlight's sidebar, search and "on this page". Pages come from scripts/gen.mjs.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import fs from 'node:fs';

const base = (process.env.SITE_BASE ?? '/blearning-online').replace(/\/$/, '');
const sidebar = JSON.parse(fs.readFileSync(new URL('./src/sidebar.json', import.meta.url), 'utf8'));

export default defineConfig({
	site: 'https://barakkol33.github.io',
	base,
	trailingSlash: 'always',
	markdown: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] },
	integrations: [
		starlight({
			title: 'לומדים',
			defaultLocale: 'root',
			locales: { root: { label: 'עברית', lang: 'he', dir: 'rtl' } },
			customCss: ['katex/dist/katex.min.css', './src/styles/theme.css'],
			components: {
				Head: './src/overrides/Head.astro',
				SiteTitle: './src/overrides/SiteTitle.astro',
				MarkdownContent: './src/overrides/MarkdownContent.astro',
			},
			routeMiddleware: './src/routeData.ts',
			sidebar,
			lastUpdated: false,
			pagination: true,
		}),
	],
});
