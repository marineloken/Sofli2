<script lang="ts">
	import { getGlobeState } from '#lib/state.svelte.ts';
	import type { Preset } from '#lib/types.ts';
	import Check from './Check.svelte';

	let { name = $bindable() }: { name: string } = $props();

	const globe = getGlobeState();
	const canSave = $derived(name.trim() !== '' && globe.onLayers.length > 0);

	function layerLine(preset: Preset) {
		const names = globe
			.presetLayerIds(preset)
			.map((id) => globe.layers.find((l) => l.id === id)!.name);
		const rest = names.length - 3;
		return `${names.length} layers: ${names.slice(0, 3).join(', ')}${rest > 0 ? ` +${rest} more` : ''}`;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!canSave) return;
		globe.savePreset(name.trim());
		name = '';
	}
</script>

<div class="panel">
	<p>
		A preset turns on a set of layers in one click. Apply one, or save the layers you have on now.
	</p>

	{#each globe.presets as preset (preset.id)}
		{const active = $derived(globe.isPresetActive(preset))}
		<div class={['box', { active }]}>
			<div class="title">
				<span>{preset.name}</span>
				<span class="type">{preset.custom ? 'Saved' : 'Built in'}</span>
			</div>
			<span class="desc">{preset.desc}</span>
			<span class="layers">{layerLine(preset)}</span>
			<div class="actions">
				{#if active}
					<span class="active-tag"><Check />Active</span>
				{:else}
					<button type="button" class="apply" onclick={() => globe.applyPreset(preset)}
						>Apply</button
					>
				{/if}
				{#if preset.custom}
					<button
						type="button"
						class="btn-small danger"
						onclick={() => globe.deletePreset(preset.id)}>Delete preset</button
					>
				{/if}
			</div>
		</div>
	{/each}

	<form onsubmit={submit}>
		<label class="field">
			Save the {globe.onLayers.length} layers you have on now
			<input type="text" placeholder="Name it, e.g. Southeast Asia trip" bind:value={name} />
		</label>
		<button type="submit" class="btn-primary" disabled={!canSave}>Save preset</button>
	</form>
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
		color: var(--muted);
	}
	.box {
		gap: 6px;
	}
	.box.active {
		border-color: var(--accent);
	}
	.title {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		font-weight: 600;
	}
	.type,
	.layers {
		font-size: 12px;
		font-weight: 400;
		color: var(--faint);
	}
	.desc {
		font-size: 13px;
		color: var(--text-3);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-top: 4px;
	}
	.active-tag {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 36px;
		padding: 0 12px;
		border-radius: 6px;
		background: var(--accent-soft);
		font-size: 12px;
		font-weight: 600;
	}
	.apply {
		min-height: 36px;
		padding: 0 14px;
		background: var(--accent);
		color: var(--accent-ink);
		border: 0;
		border-radius: 6px;
		font-size: 12px;
		font-weight: 600;
	}
	form {
		padding-top: 14px;
		border-top: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	form .btn-primary {
		align-self: flex-start;
	}
</style>
