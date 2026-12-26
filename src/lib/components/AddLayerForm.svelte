<script lang="ts">
	import { CATEGORIES, JOB_STAGES, categoryLabel } from '#lib/data/catalog.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';
	import type { CategoryId, Kind } from '#lib/types.ts';
	import Check from './Check.svelte';

	let { draft }: { draft: { name: string; cat: CategoryId; kind: Kind } } = $props();

	const globe = getGlobeState();
	const name = $derived(draft.name.trim());

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!name) return;
		globe.addJob(name, draft.cat, draft.kind);
		draft.name = '';
	}
</script>

<form onsubmit={submit}>
	<h2>Add a layer</h2>
	<label class="field">
		What should it show?
		<input
			type="text"
			placeholder="e.g. Abortion law, press freedom, same-sex marriage"
			bind:value={draft.name}
		/>
	</label>
	<div class="options">
		<label class="field">
			Category
			<select bind:value={draft.cat}>
				{#each CATEGORIES as category (category.id)}
					<option value={category.id}>{category.label}</option>
				{/each}
			</select>
		</label>
		<label class="field">
			Kind
			<select bind:value={draft.kind}>
				<option value="fact">Fact</option>
				<option value="measure">Outside measure</option>
				<option value="judgment">Our judgment</option>
			</select>
		</label>
		<button type="submit" class="btn-primary" disabled={!name}>Add layer</button>
	</div>

	{#each globe.jobs as job (job.id)}
		<div class="box">
			<div class="title">
				<span>{job.name}</span>
				<span class="category">{categoryLabel(job.cat)}</span>
			</div>
			<div
				class="track"
				role="progressbar"
				aria-label="{job.name}: {JOB_STAGES[job.stage].label}"
				aria-valuemin="0"
				aria-valuemax={JOB_STAGES.length}
				aria-valuenow={job.stage + 1}
			>
				<div style:width="{((job.stage + 0.5) / JOB_STAGES.length) * 100}%"></div>
			</div>
			<ol>
				{#each JOB_STAGES as stage, i (stage.label)}
					<li class={{ current: i === job.stage, todo: i > job.stage }}>
						{#if i < job.stage}<Check />{:else}<span class="dot"></span>{/if}{stage.label}
					</li>
				{/each}
			</ol>
			<span class="detail">{job.detail ?? JOB_STAGES[job.stage].detail}</span>
		</div>
	{/each}
</form>

<style>
	form {
		padding: 16px;
		border-top: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	h2 {
		margin: 0;
		font-family: var(--display);
		font-size: 15px;
		font-weight: 600;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		align-items: flex-end;
	}
	.options .field {
		flex: 1 1 120px;
	}
	.title {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		font-weight: 600;
	}
	.category {
		font-size: 12px;
		font-weight: 400;
		color: var(--faint);
	}
	.track {
		height: 6px;
		background: var(--track);
		border-radius: 999px;
		overflow: hidden;
	}
	.track div {
		height: 100%;
		background: var(--accent);
		border-radius: 999px;
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 6px;
	}
	li {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 11px;
		color: var(--muted);
	}
	li.todo {
		color: var(--faint);
	}
	li.current {
		font-weight: 600;
		color: var(--text);
	}
	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		border: 1px solid #5b6878;
		box-sizing: border-box;
	}
	.current .dot {
		border: 0;
		background: var(--accent);
		box-shadow: 0 0 0 3px rgba(79, 179, 169, 0.25);
	}
	.detail {
		font-size: 12px;
		color: var(--muted);
	}
</style>
