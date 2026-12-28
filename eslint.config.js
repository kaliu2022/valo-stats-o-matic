import prettier from 'eslint-config-prettier';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	prettier,
	...svelte.configs['flat/prettier'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte'],

		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		}
	},
	{
		// TypeScript already checks this, and no-undef doesn't know about global types like App
		files: ['**/*.ts', '**/*.svelte'],
		rules: { 'no-undef': 'off' }
	},
	{
		// Compiler warnings are reported by `npm run check`
		files: ['**/*.svelte'],
		rules: { 'svelte/valid-compile': ['error', { ignoreWarnings: true }] }
	},
	{
		ignores: ['build/', '.svelte-kit/', 'dist/']
	}
);
