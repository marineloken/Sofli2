import type { CategoryId, Frequency } from '#lib/types.ts';

/** Placeholder carried over from the design: replace once the project has a name. */
export const PROJECT_NAME = '[Project name]';
export const TAGLINE = 'Geopolitics through a liberal lens';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
	{ id: 'queer', label: 'Queer rights' },
	{ id: 'women', label: 'Women’s equality' },
	{ id: 'nations', label: 'Stateless nations' },
	{ id: 'align', label: 'Alignments' }
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!.label;

/** `days` is the update interval; a layer older than that is overdue. */
export const FREQUENCIES: Record<
	Frequency,
	{ option: string; label: string; next: string; days: number }
> = {
	off: { option: 'Never', label: 'No updates', next: '', days: Infinity },
	daily: { option: 'Daily', label: 'Daily', next: 'tomorrow', days: 1 },
	weekly: { option: 'Weekly', label: 'Weekly', next: 'in 7 days', days: 7 },
	monthly: { option: 'Monthly', label: 'Monthly', next: 'in 30 days', days: 30 },
	quarterly: { option: 'Quarterly', label: 'Quarterly', next: 'in 90 days', days: 90 }
};

export const JOB_STAGES = [
	{ label: 'Thinking', detail: 'Planning sources and fields' },
	{ label: 'Web scraping', detail: 'Reading country pages' },
	{ label: 'Processing', detail: 'Checking values and tagging their kind' },
	{ label: 'Saving layer', detail: 'Writing to the facts table' }
];

export const CHAT_SUGGESTIONS = [
	'Where can I travel with my girlfriend in Southeast Asia?',
	'Countries that recognise Kosovo but have a separatist region'
];
