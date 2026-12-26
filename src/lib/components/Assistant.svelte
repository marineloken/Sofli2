<script lang="ts">
	import { tick } from 'svelte';
	import { CHAT_SUGGESTIONS } from '#lib/data/catalog.ts';
	import { getGlobeState } from '#lib/state.svelte.ts';
	import KindBadge from './KindBadge.svelte';

	const globe = getGlobeState();

	let input = $state('');
	let log: HTMLElement;

	async function send(event: SubmitEvent) {
		event.preventDefault();
		const text = input.trim();
		if (!text) return;
		globe.ask(text);
		input = '';
		await tick();
		log.scrollTop = log.scrollHeight;
	}
</script>

<section aria-label="AI assistant">
	<div class="log" bind:this={log} aria-live="polite">
		{#each globe.chat as message, i (i)}
			{#if message.role === 'user'}
				<div class="user">{message.text}</div>
			{:else}
				<div class="assistant">
					{#each message.lines as line (line)}
						<div class="line">
							{#if line.kind}<KindBadge kind={line.kind} size="sm" />{/if}
							<span>{line.text}</span>
						</div>
					{/each}
				</div>
			{/if}
		{/each}
	</div>
	<div class="suggestions">
		{#each CHAT_SUGGESTIONS as suggestion (suggestion)}
			<button type="button" onclick={() => (input = suggestion)}>{suggestion}</button>
		{/each}
	</div>
	<form onsubmit={send}>
		<input
			type="text"
			aria-label="Ask the globe"
			placeholder="Ask the globe anything about a country, a vote or a trip"
			bind:value={input}
		/>
		<button type="submit" aria-label="Send">
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg
			>
		</button>
	</form>
</section>

<style>
	section {
		background: var(--panel);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.log {
		max-height: 220px;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.user {
		align-self: flex-end;
		max-width: 80%;
		padding: 8px 12px;
		background: var(--track);
		border-radius: 12px;
	}
	.assistant {
		max-width: 90%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.line {
		display: flex;
		align-items: baseline;
		gap: 8px;
		color: var(--text-2);
	}
	.suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.suggestions button {
		min-height: 36px;
		padding: 0 12px;
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 999px;
		color: var(--text-3);
		font-size: 12px;
	}
	form {
		display: flex;
		gap: 8px;
	}
	input {
		flex: 1 1 auto;
		min-width: 0;
		height: 44px;
		padding: 0 14px;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 10px;
		color: var(--text);
	}
	form button {
		width: 44px;
		height: 44px;
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--accent);
		border: 0;
		border-radius: 10px;
		color: var(--accent-ink);
	}
</style>
