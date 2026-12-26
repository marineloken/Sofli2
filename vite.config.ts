import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

/**
 * CesiumJS loads its web workers and assets at runtime from a base URL, so they have to be served
 * as static files. Copies them to static/cesium (gitignored) when the installed version changes.
 */
function cesiumStatic(): Plugin {
	const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
	return {
		name: 'cesium-static',
		config() {
			const { version } = JSON.parse(
				readFileSync(path('node_modules/cesium/package.json'), 'utf8')
			);
			const target = path('static/cesium');
			const stamp = `${target}/VERSION`;
			if (existsSync(stamp) && readFileSync(stamp, 'utf8') === version) return;
			rmSync(target, { recursive: true, force: true });
			for (const dir of ['Assets', 'ThirdParty', 'Workers']) {
				cpSync(path(`node_modules/cesium/Build/Cesium/${dir}`), `${target}/${dir}`, {
					recursive: true
				});
			}
			writeFileSync(stamp, version);
		}
	};
}

export default defineConfig({
	plugins: [
		cesiumStatic(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	],
	// Cesium is large by nature and only loads with the globe.
	build: { chunkSizeWarningLimit: 6000 }
});
