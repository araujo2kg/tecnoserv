import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{
		ignores: [
			'**/dist/**',
			'**/coverage/**',
			'backend/src/generated/**',
			'**/*.mjs',
			'**/*.cjs',
		],
	},
	{
		files: ['**/*.{ts,tsx}'],
		extends: [
			js.configs.recommended,
			...tseslint.configs.recommendedTypeChecked,
		],
		languageOptions: {
			globals: { ...globals.node, ...globals.browser, ...globals.jest },
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: { curly: 'error' },
	},
	prettier,
);
