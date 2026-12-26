<script lang="ts">
	import { onMount } from 'svelte';
	import Assistant from '#lib/components/Assistant.svelte';
	import GlobeView from '#lib/components/GlobeView.svelte';
	import Header from '#lib/components/Header.svelte';
	import LayerPanel from '#lib/components/LayerPanel.svelte';
	import { PROJECT_NAME, TAGLINE } from '#lib/data/catalog.ts';
	import { GlobeState, setGlobeState } from '#lib/state.svelte.ts';

	const globe = setGlobeState(new GlobeState());

	onMount(() => {
		const timer = setInterval(() => globe.advanceJobs(), 1600);
		return () => clearInterval(timer);
	});
</script>

<svelte:head>
	<title>{PROJECT_NAME}</title>
	<meta name="description" content={TAGLINE} />
</svelte:head>

<div class="page">
	<Header />
	<div class="columns">
		<LayerPanel />
		<main>
			<GlobeView />
			<Assistant />
		</main>
	</div>
</div>

<style>
	.page {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	.columns {
		display: flex;
		flex-wrap: wrap;
		flex: 1 1 auto;
	}
	main {
		flex: 999 1 560px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 20px 24px 24px;
		box-sizing: border-box;
	}
</style>
