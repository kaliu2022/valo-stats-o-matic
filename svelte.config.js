import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { loadEnv } from 'vite';

const supabase = loadEnv('production', process.cwd(), 'PUBLIC_').PUBLIC_SUPABASE_URL ?? '';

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
		adapter: adapter(),

		// What pages may load and connect to. Anything else is blocked by the browser.
		csp: {
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self', 'unsafe-inline'],
				'img-src': [
					'self',
					'data:',
					'blob:',
					'https://media.valorant-api.com',
					'https://cdn.discordapp.com',
					'https://www.vlr.gg'
				],
				'connect-src': [
					'self',
					'https://valorant-api.com',
					// Supabase uses a web socket for live updates
					...(supabase ? [supabase, supabase.replace(/^http/, 'ws')] : [])
				],
				'object-src': ['none'],
				'base-uri': ['none'],
				'form-action': ['self'],
				'frame-ancestors': ['none']
			}
		}
	}
};

export default config;
