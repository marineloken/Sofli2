<script lang="ts">
	import { FREQUENCIES } from '#lib/data/catalog.ts';
	import { daysSince, formatAge, formatDay } from '#lib/dates.ts';
	import { getGlobeState, isOverdue } from '#lib/state.svelte.ts';
	import type { Layer } from '#lib/types.ts';
	import KindBadge from './KindBadge.svelte';

	let {
		layer,
		expanded,
		ontoggle
	}: { layer: Layer; expanded: boolean; ontoggle: () => void } = $props();

	const globe = getGlobeState();

	const locked = $derived(globe.isLocked(layer));
	const freq = $derived(FREQUENCIES[layer.freq]);
	const subline = $derived(
		locked
			? 'Hidden while our judgments are off'
			: `${freq.label} · updated ${formatDay(layer.updated)}${isOverdue(layer) ? ' · overdue' : ''}`
	);
	const nextRun = $derived(layer.freq === 'off' ? 'updates off' : `next run ${freq.next}`);
</script>

<div class="row">
	<input
		type="checkbox"
		id="layer-{layer.id}"
		disabled={locked}
		bind:checked={() => layer.on && !locked, (on) => (layer.on = on)}
	/>
	<label for="layer-{layer.id}">
		<span class="name">{layer.name}</span>
		<span class="meta">
			<KindBadge kind={layer.kind} />
			<span class="subline">{subline}</span>
		</span>
	</label>
	<span class="tipwrap">
		<button
			type="button"
			class="btn-icon"
			aria-label="About {layer.name}"
			aria-describedby="tip-{layer.id}"
		>
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg
			>
		</button>
		<span class="tip" role="tooltip" id="tip-{layer.id}">
			<span>{layer.desc}</span>
			<span class="source">Source: {layer.src}</span>
		</span>
	</span>
	<button
		type="button"
		class="btn-icon"
		aria-label="Settings for {layer.name}"
		aria-expanded={expanded}
		onclick={ontoggle}
	>
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			aria-hidden="true"
			><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle
				cx="10"
				cy="17"
				r="2"
			/></svg
		>
	</button>
</div>

{#if expanded}
	<div class="settings">
		<label>
			Update
			<select bind:value={layer.freq}>
				{#each Object.entries(FREQUENCIES) as [value, { option }] (value)}
					<option {value}>{option}</option>
				{/each}
			</select>
		</label>
		<span>
			Last updated {formatDay(layer.updated)} ({formatAge(daysSince(layer.updated))}) · {nextRun}
		</span>
		<button type="button" class="btn-small danger" onclick={() => globe.deleteLayer(layer)}
			>Delete layer</button
		>
	</div>
{/if}

<style>
	.row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 4px 4px 4px 8px;
		border-radius: 8px;
		min-height: 48px;
	}
	.row input {
		accent-color: var(--accent);
		width: 18px;
		height: 18px;
		margin: 0;
		flex: none;
	}
	.row label {
		flex: 1 1 auto;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
		cursor: pointer;
	}
	.name {
		font-size: 14px;
		font-weight: 500;
		color: var(--text);
	}
	.name,
	.subline {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.meta {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		color: var(--faint);
	}
	.tip {
		display: none;
		position: absolute;
		left: 36px;
		right: 8px;
		top: calc(100% - 4px);
		z-index: 5;
		padding: 10px 12px;
		background: var(--tooltip);
		border: 1px solid var(--border-strong);
		border-radius: 8px;
		font-size: 12px;
		line-height: 1.45;
		color: var(--text-2);
	}
	.tip span {
		display: block;
	}
	.tip .source {
		margin-top: 6px;
		color: var(--muted);
	}
	.tipwrap:hover .tip,
	.tipwrap:focus-within .tip {
		display: block;
	}
	.settings {
		margin: 0 8px 8px 36px;
		padding: 10px 12px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 8px;
		font-size: 12px;
		color: var(--faint);
	}
	.settings label {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--muted);
	}
	select {
		height: 36px;
		padding: 0 8px;
		background: var(--raised);
		color: var(--text);
		border: 1px solid var(--border-strong);
		border-radius: 6px;
	}
	.settings button {
		margin-left: auto;
	}
</style>
