import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	// These components use Svelte 4 syntax, which Svelte 5 still supports
	compilerOptions: {
		warningFilter: (warning) => !warning.code.endsWith('_deprecated')
	},

	kit: {
		adapter: adapter()
	}
};

export default config;
