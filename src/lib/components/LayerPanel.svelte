<script lang="ts">
	import { getGlobeState } from '#lib/state.svelte.ts';
	import type { CategoryId, Kind } from '#lib/types.ts';
	import DeletedTab from './DeletedTab.svelte';
	import LayersTab from './LayersTab.svelte';
	import PresetsTab from './PresetsTab.svelte';

	const globe = getGlobeState();

	let active = $state<'layers' | 'presets' | 'deleted'>('layers');

	// These outlive a tab switch, like the rest of what the person has typed or picked.
	let search = $state<{ query: string; category: CategoryId | 'all' }>({
		query: '',
		category: 'all'
	});
	let draft = $state<{ name: string; cat: CategoryId; kind: Kind }>({
		name: '',
		cat: 'queer',
		kind: 'measure'
	});
	let presetName = $state('');

	const tabs = $derived([
		{ id: 'layers' as const, label: 'Layers' },
		{ id: 'presets' as const, label: 'Presets' },
		{ id: 'deleted' as const, label: `Deleted (${globe.deleted.length})` }
	]);
</script>

<aside aria-label="Layers">
	<div class="tabs" role="tablist" aria-label="Layer lists">
		{#each tabs as tab (tab.id)}
			<button
				type="button"
				role="tab"
				id="tab-{tab.id}"
				aria-selected={active === tab.id}
				aria-controls="layer-tabpanel"
				onclick={() => (active = tab.id)}>{tab.label}</button
			>
		{/each}
	</div>

	<div id="layer-tabpanel" role="tabpanel" aria-labelledby="tab-{active}">
		{#if active === 'layers'}
			<LayersTab {search} {draft} />
		{:else if active === 'presets'}
			<PresetsTab bind:name={presetName} />
		{:else}
			<DeletedTab />
		{/if}
	</div>
</aside>

<style>
	aside {
		flex: 1 1 380px;
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		background: var(--panel);
		border-right: 1px solid var(--border);
	}
	.tabs {
		display: flex;
		gap: 4px;
		padding: 12px 16px 0;
		border-bottom: 1px solid var(--border);
	}
	button {
		padding: 10px 14px;
		min-height: 44px;
		background: transparent;
		border: 0;
		border-bottom: 2px solid transparent;
		color: var(--muted);
	}
	button[aria-selected='true'] {
		border-bottom-color: var(--accent);
		color: var(--text);
		font-weight: 600;
	}
</style>
