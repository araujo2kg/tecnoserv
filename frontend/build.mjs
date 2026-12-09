import { copyFile, mkdir } from 'node:fs/promises';
import { build, context } from 'esbuild';

await mkdir('dist', { recursive: true });
await copyFile('index.html', 'dist/index.html');

const options = {
	entryPoints: ['src/main.tsx'],
	bundle: true,
	jsx: 'automatic',
	outdir: 'dist',
	charset: 'utf8',
	target: 'es2022',
	logLevel: 'info',
};
if (process.argv.includes('--watch')) {
	const builder = await context(options);
	await builder.watch();
} else {
	await build(options);
}
