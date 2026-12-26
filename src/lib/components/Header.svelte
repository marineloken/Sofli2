<script lang="ts">
	import { PROJECT_NAME, TAGLINE } from '#lib/data/catalog.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';
	import KindBadge from './KindBadge.svelte';

	const globe = getGlobeState();
</script>

<header>
	<div class="brand">
		<svg
			width="30"
			height="30"
			viewBox="0 0 24 24"
			fill="none"
			stroke="#4fb3a9"
			stroke-width="1.5"
			aria-hidden="true"
			><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path
				d="M3 12h18"
			/></svg
		>
		<div>
			<h1>{PROJECT_NAME}</h1>
			<p>{TAGLINE}</p>
		</div>
	</div>
	<div class="kinds">
		<span class="caption">Kinds of data</span>
		<KindBadge kind="fact" size="lg" />
		<KindBadge kind="measure" size="lg" />
		<KindBadge kind="judgment" size="lg" />
		<label>
			<input type="checkbox" bind:checked={globe.showJudgments} />
			Show our judgments
		</label>
	</div>
</header>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 24px;
		border-bottom: 1px solid var(--border);
		background: var(--panel);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	h1 {
		margin: 0;
		font-family: var(--display);
		font-size: 18px;
		font-weight: 600;
	}
	p {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}
	.kinds {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.caption {
		font-size: 12px;
		color: var(--muted);
	}
	label {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 0 12px;
		min-height: 44px;
		box-sizing: border-box;
		border: 1px solid var(--border);
		border-radius: 8px;
		font-size: 13px;
		cursor: pointer;
	}
	input {
		accent-color: #f0b45a;
		width: 16px;
		height: 16px;
		margin: 0;
	}
</style>
