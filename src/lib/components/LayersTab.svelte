<script lang="ts">
	import { CATEGORIES } from '#lib/data/catalog.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';
	import type { CategoryId, Kind, Layer } from '#lib/types.ts';
	import AddLayerForm from './AddLayerForm.svelte';
	import LayerRow from './LayerRow.svelte';

	let {
		search,
		draft
	}: {
		search: { query: string; category: CategoryId | 'all' };
		draft: { name: string; cat: CategoryId; kind: Kind };
	} = $props();

	const globe = getGlobeState();

	let expandedId = $state<string | null>(null);

	const chips = [{ id: 'all' as const, label: 'All' }, ...CATEGORIES];
	const query = $derived(search.query.trim().toLowerCase());

	const matches = (l: Layer) =>
		(search.category === 'all' || l.cat === search.category) &&
		`${l.name} ${l.desc} ${l.src}`.toLowerCase().includes(query);

	const groups = $derived(
		CATEGORIES.map((c) => {
			const all = globe.layers.filter((l) => l.cat === c.id);
			return {
				...c,
				items: all.filter(matches),
				count: `${all.filter((l) => l.on).length} of ${all.length} on`
			};
		}).filter((g) => g.items.length > 0)
	);
</script>

<div class="filters">
	<div class="search">
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="#8b98a5"
			stroke-width="2"
			stroke-linecap="round"
			aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></svg
		>
		<input
			type="search"
			aria-label="Search layers"
			placeholder="Search layers, descriptions, sources"
			bind:value={search.query}
		/>
	</div>
	<div class="chips">
		{#each chips as chip (chip.id)}
			<button
				type="button"
				aria-pressed={search.category === chip.id}
				onclick={() => (search.category = chip.id)}>{chip.label}</button
			>
		{/each}
	</div>
	<p>
		{globe.onLayers.length} of {globe.layers.length} layers on · hover the i for description and source
	</p>
</div>

<div class="list">
	{#each groups as group (group.id)}
		<div class="group"><span>{group.label}</span><span>{group.count}</span></div>
		{#each group.items as layer (layer.id)}
			<LayerRow
				{layer}
				expanded={expandedId === layer.id}
				ontoggle={() => (expandedId = expandedId === layer.id ? null : layer.id)}
			/>
		{/each}
	{:else}
		<p class="empty">No layers match your search. Add it as a new layer below.</p>
	{/each}
</div>

<AddLayerForm {draft} />

<style>
	.filters {
		padding: 12px 16px 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.search {
		position: relative;
	}
	.search svg {
		position: absolute;
		left: 12px;
		top: 14px;
	}
	.search input {
		width: 100%;
		box-sizing: border-box;
		height: 44px;
		padding: 0 12px 0 36px;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 8px;
		color: var(--text);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.chips button {
		padding: 6px 12px;
		min-height: 36px;
		border-radius: 999px;
		border: 1px solid var(--border);
		background: transparent;
		color: var(--text-3);
		font-size: 13px;
	}
	.chips button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--text);
		font-weight: 500;
	}
	p {
		margin: 0;
		font-size: 12px;
		color: var(--faint);
	}
	.list {
		max-height: 460px;
		overflow-y: auto;
		padding: 0 8px 12px;
	}
	.group {
		display: flex;
		justify-content: space-between;
		padding: 14px 8px 4px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
	}
	.empty {
		margin: 16px 8px;
		font-size: 13px;
		color: var(--muted);
	}
</style>
