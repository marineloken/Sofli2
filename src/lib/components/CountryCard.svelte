<script lang="ts">
	import { daysSince, formatAge, formatDay } from '#lib/dates.ts';
	import { getGlobeState, isOverdue } from '#lib/state.svelte.ts';
	import type { Layer } from '#lib/types.ts';
	import KindBadge from './KindBadge.svelte';

	const globe = getGlobeState();

	function freshness(layer: Layer) {
		const when = `${formatDay(layer.updated)} · ${formatAge(daysSince(layer.updated))}`;
		if (layer.freq === 'off') return { status: 'event', text: `As of ${when}` };
		if (isOverdue(layer)) return { status: 'overdue', text: `Checked ${when} · update overdue` };
		return { status: 'fresh', text: `Checked ${when}` };
	}
</script>

<section aria-label="{globe.country.name} country card">
	<div class="head">
		<div>
			<h2>{globe.country.name}</h2>
			<p>
				Showing {globe.cardRows.length} selected {globe.cardRows.length === 1 ? 'layer' : 'layers'}
			</p>
		</div>
		<button
			type="button"
			class="btn-icon"
			aria-label="Close country card"
			onclick={() => (globe.cardOpen = false)}
		>
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg
			>
		</button>
	</div>

	{#each globe.cardRows as { layer, value } (layer.id)}
		<div class="row">
			<div class="label">
				<span>{layer.name}</span>
				<KindBadge kind={layer.kind} size="sm" />
			</div>
			{#if value}
				{const { status, text } = $derived(freshness(layer))}
				<span class="value">{value}</span>
				<span class="age {status}"><span class="dot"></span>{text}</span>
			{:else}
				<span class="none">No data yet</span>
			{/if}
		</div>
	{:else}
		<p class="empty">Turn on a layer to see it here.</p>
	{/each}

	<div class="foot">
		<span>Each value links to its source</span>
		<!-- The profile page isn't designed yet. -->
		<a href="#profile" onclick={(event) => event.preventDefault()}>Open full profile</a>
	</div>
</section>

<style>
	section {
		position: absolute;
		top: 16px;
		right: 16px;
		width: 360px;
		max-width: calc(100% - 32px);
		max-height: calc(100% - 32px);
		overflow-y: auto;
		background: var(--raised);
		border: 1px solid var(--border-strong);
		border-radius: 12px;
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
		padding: 14px 8px 12px 16px;
	}
	h2 {
		margin: 0;
		font-family: var(--display);
		font-size: 20px;
		font-weight: 600;
	}
	.head p {
		margin: 2px 0 0;
		font-size: 12px;
		color: var(--faint);
	}
	.row {
		padding: 10px 16px;
		border-top: 1px solid var(--border-soft);
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.label {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		font-size: 12px;
		color: var(--faint);
	}
	.value {
		font-size: 14px;
		color: var(--text);
	}
	.none {
		font-size: 13px;
		font-style: italic;
		color: var(--faint);
	}
	.age {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 11.5px;
		color: var(--faint);
	}
	.age.overdue {
		color: var(--danger);
	}
	.dot {
		flex: none;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		box-sizing: border-box;
	}
	.fresh .dot {
		background: var(--accent);
	}
	.overdue .dot {
		background: var(--danger);
	}
	.event .dot {
		border: 1px solid var(--faint);
	}
	.empty {
		margin: 0;
		padding: 12px 16px;
		border-top: 1px solid var(--border-soft);
		font-size: 13px;
		color: var(--muted);
	}
	.foot {
		padding: 12px 16px;
		border-top: 1px solid var(--border-soft);
		display: flex;
		justify-content: space-between;
		gap: 8px;
		font-size: 12px;
		color: var(--faint);
	}
</style>
