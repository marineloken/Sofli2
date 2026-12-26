/** Every value on the globe is one of these three kinds, and the UI always shows which. */
export type Kind = 'fact' | 'measure' | 'judgment';
export type CategoryId = 'queer' | 'women' | 'nations' | 'align';
export type Frequency = 'off' | 'daily' | 'weekly' | 'monthly' | 'quarterly';

export interface Layer {
	id: string;
	cat: CategoryId;
	name: string;
	kind: Kind;
	desc: string;
	src: string;
	freq: Frequency;
	/** ISO date, e.g. 2026-12-12 */
	updated: string;
	on: boolean;
}

export interface DeletedLayer extends Layer {
	deletedOn: string;
}

export interface Preset {
	id: string;
	name: string;
	desc: string;
	custom: boolean;
	/** Either an explicit list of layer ids, or every layer of one kind. */
	layers: string[] | { kind: Kind };
}

export interface Job {
	id: string;
	name: string;
	cat: CategoryId;
	kind: Kind;
	/** Index into JOB_STAGES */
	stage: number;
	/** Overrides the stage's standard description. */
	detail?: string;
	/** Sample job that never advances. */
	demo?: boolean;
}

export type ChatMessage =
	| { role: 'user'; text: string }
	| { role: 'assistant'; lines: { kind: Kind | null; text: string }[] };

export interface Country {
	/** ISO 3166-1 numeric code, or the name for places without one. */
	id: string;
	name: string;
	/** Where the country's pin sits on the globe. */
	lon: number;
	lat: number;
}
