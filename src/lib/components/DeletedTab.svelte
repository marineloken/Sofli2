<script lang="ts">
	import { categoryLabel } from '#lib/data/catalog.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';

	const globe = getGlobeState();

	/** Id of the layer whose purge is waiting for a yes, or 'all'. */
	let confirming = $state<string | null>(null);

	function purge(id: string) {
		globe.purgeLayer(id);
		confirming = null;
	}

	function purgeAll() {
		globe.purgeAll();
		confirming = null;
	}
</script>

{#snippet confirm(question: string, action: string, onconfirm: () => void)}
	<div class="confirm">
		<span>{question}</span>
		<button type="button" class="btn-small danger-solid" onclick={onconfirm}>{action}</button>
		<button type="button" class="btn-small" onclick={() => (confirming = null)}>Cancel</button>
	</div>
{/snippet}

<div class="panel">
	<p class="intro">
		Deleted layers stop updating and leave the globe. Restore one, or purge it to remove its data for
		good.
	</p>

	{#each globe.deleted as layer (layer.id)}
		<div class="box">
			<div class="title">
				<span>{layer.name}</span>
				<span class="faint">{categoryLabel(layer.cat)}</span>
			</div>
			<span class="faint">Deleted {layer.deletedOn}</span>
			{#if confirming === layer.id}
				{@render confirm('Purge for good? This can’t be undone.', 'Purge', () => purge(layer.id))}
			{:else}
				<div class="actions">
					<button type="button" class="btn-small" onclick={() => globe.restoreLayer(layer)}
						>Restore</button
					>
					<button type="button" class="btn-small danger" onclick={() => (confirming = layer.id)}
						>Purge</button
					>
				</div>
			{/if}
		</div>
	{:else}
		<p class="empty">Nothing deleted.</p>
	{/each}

	{#if globe.deleted.length > 0}
		{#if confirming === 'all'}
			{@render confirm('Purge every deleted layer for good?', 'Purge all', purgeAll)}
		{:else}
			<button type="button" class="purge-all" onclick={() => (confirming = 'all')}
				>Purge all deleted layers</button
			>
		{/if}
	{/if}
</div>

<style>
	.panel {
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	p {
		margin: 0;
		font-size: 13px;
	}
	.intro {
		color: var(--muted);
	}
	.empty {
		color: var(--faint);
	}
	.title {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		font-weight: 500;
	}
	.faint {
		font-size: 12px;
		font-weight: 400;
		color: var(--faint);
	}
	.actions {
		display: flex;
		gap: 8px;
	}
	.confirm {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: var(--danger);
	}
	.purge-all {
		align-self: flex-start;
		min-height: 40px;
		padding: 0 14px;
		background: transparent;
		color: var(--danger);
		border: 1px solid var(--danger-border);
		border-radius: 8px;
		font-size: 13px;
	}
</style>
