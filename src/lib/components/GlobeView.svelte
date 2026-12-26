<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { PINNED_COUNTRIES } from '#lib/data/countries.ts';
	import type { GlobeScene, ScreenPoint } from '#lib/globe/scene.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';
	import type { Country } from '#lib/types.ts';
	import CountryCard from './CountryCard.svelte';

	const globe = getGlobeState();

	let host: HTMLElement;
	let scene = $state.raw<GlobeScene>();
	let failed = $state(false);
	let width = $state(0);
	let height = $state(0);

	// The globe sits in the space the open card leaves free. The canvas itself always covers the
	// whole panel: it is widened past the left and bottom edges until its centre is that space's centre.
	const PAD = { top: 72, bottom: 24, left: 24 };
	const padRight = $derived(globe.cardOpen ? Math.min(392, width * 0.45) : 24);
	const canvasLeft = $derived(PAD.left - padRight);
	const canvasWidth = $derived(width - canvasLeft);
	const canvasHeight = $derived(height + PAD.top - PAD.bottom);
	const radius = $derived(Math.min(460, (width - PAD.left - padRight) * 0.7) * 0.475);

	const pins = $derived(
		PINNED_COUNTRIES.some((c) => c.id === globe.country.id)
			? PINNED_COUNTRIES
			: [...PINNED_COUNTRIES, globe.country]
	);
	let frame = $state.raw(0);
	const placedPins = $derived.by(() => {
		void frame; // the camera isn't reactive, so follow drawn frames instead
		return pins
			.map((country) => ({ country, at: scene?.project(country.lon, country.lat) }))
			.filter((pin): pin is { country: Country; at: ScreenPoint } => pin.at !== undefined);
	});

	onMount(() => {
		let unmounted = false;
		let created: GlobeScene | undefined;
		(async () => {
			try {
				const { createGlobeScene } = await import('#lib/globe/scene.ts');
				if (unmounted) return;
				created = await createGlobeScene(host, {
					baseUrl: `${resolve('/')}cesium/`,
					onselect: (country) => globe.selectCountry(country),
					onframe: () => frame++
				});
				if (unmounted) created.destroy();
				else scene = created;
			} catch (error) {
				console.error(error);
				failed = true;
			}
		})();
		return () => {
			unmounted = true;
			created?.destroy();
		};
	});

	$effect(() => scene?.select(globe.country.id));
	$effect(() => {
		if (radius > 0) scene?.fit(canvasWidth, canvasHeight, radius);
	});
</script>

<div class="globe" bind:clientWidth={width} bind:clientHeight={height}>
	<div
		class="canvas"
		style:left="{canvasLeft}px"
		style:width="{canvasWidth}px"
		style:height="{canvasHeight}px"
	>
		<div class="host" bind:this={host}></div>
		{#each placedPins as { country, at } (country.id)}
			<button
				type="button"
				style:left="{at.x}px"
				style:top="{at.y}px"
				onclick={() => globe.selectCountry(country)}
			>
				<span></span>{country.name}
			</button>
		{/each}
	</div>

	<div class="hint">
		<p class="eyebrow">Globe</p>
		<p>
			{failed
				? 'The globe couldn’t load. Try reloading, or a browser with WebGL.'
				: 'Click a country to see your selected layers'}
		</p>
	</div>

	{#if globe.cardOpen}<CountryCard />{/if}
</div>

<style>
	.globe {
		position: relative;
		flex: 1 1 auto;
		min-height: 600px;
		background: var(--globe-bg);
		border: 1px solid var(--border);
		border-radius: 12px;
		overflow: hidden;
	}
	.canvas {
		position: absolute;
		top: 0;
	}
	.host {
		position: absolute;
		inset: 0;
	}
	.host :global(.cesium-widget),
	.host :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
	}
	button {
		position: absolute;
		/* Puts the dot, not the pill, on the country. */
		transform: translate(-19px, -50%);
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 14px;
		background: var(--raised);
		border: 1px solid var(--accent);
		border-radius: 999px;
		color: var(--text);
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
	}
	button span {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent);
	}
	.hint {
		position: absolute;
		left: 20px;
		top: 16px;
		pointer-events: none;
	}
	p {
		margin: 2px 0 0;
		font-size: 13px;
		color: var(--muted);
	}
	.eyebrow {
		margin: 0;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--faint);
	}
</style>
