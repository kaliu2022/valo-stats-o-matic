import aspectRatio from '@tailwindcss/aspect-ratio';
import containerQueries from '@tailwindcss/container-queries';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		extend: {
			colors: {
				canvas: '#0b0f14',
				panel: '#11171e',
				raised: '#1a222c',
				line: '#2a3440',
				fg: '#ece8e1',
				muted: '#8b98a5',
				// Marks what is selected. Too bright for white text, which goes on "action".
				accent: '#ff4655',
				action: '#d4303f',
				// Only for "on" and "up to date"
				live: '#2dd4a0'
			},
			fontFamily: {
				sans: ['"DIN Next"', 'system-ui', 'sans-serif'],
				display: ['Tungsten', 'Impact', 'sans-serif']
			}
		}
	},

	plugins: [typography, forms, containerQueries, aspectRatio]
} satisfies Config;
