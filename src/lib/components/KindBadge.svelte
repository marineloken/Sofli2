<script lang="ts">
	import type { Kind } from '#lib/types.ts';

	let { kind, size = 'md' }: { kind: Kind; size?: 'sm' | 'md' | 'lg' } = $props();

	const LONG = { fact: 'Fact', measure: 'Outside measure', judgment: 'Our judgment' };
	const SHORT = { fact: 'Fact', measure: 'Outside', judgment: 'Ours' };
</script>

<span class="badge {kind} {size}">{(size === 'lg' ? LONG : SHORT)[kind]}</span>

<style>
	.badge {
		flex: none;
		font-size: 11px;
		font-weight: 600;
		padding: 1px 7px;
		border-radius: 999px;
		border: 1px solid;
	}
	.sm {
		font-size: 10.5px;
		padding: 1px 6px;
	}
	.lg {
		padding: 3px 8px;
	}
	.fact {
		color: #d0d7de;
		background: rgba(208, 215, 222, 0.1);
		border-color: rgba(208, 215, 222, 0.3);
	}
	.measure {
		color: #8cc4ff;
		background: rgba(108, 182, 255, 0.12);
		border-color: rgba(108, 182, 255, 0.35);
	}
	.judgment {
		color: #f3c27a;
		background: rgba(240, 180, 90, 0.12);
		border-color: rgba(240, 180, 90, 0.35);
	}
</style>
