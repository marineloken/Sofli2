import { createContext } from 'svelte';
import { CATEGORIES, FREQUENCIES, JOB_STAGES } from '#lib/data/catalog.ts';
import { COUNTRY_VALUES, TURKIYE } from '#lib/data/countries.ts';
import {
	SAMPLE_CHAT,
	SAMPLE_DELETED,
	SAMPLE_JOBS,
	SAMPLE_LAYERS,
	SAMPLE_PRESETS
} from '#lib/data/sample.ts';
import { daysSince, todayIso } from '#lib/dates.ts';
import type {
	CategoryId,
	ChatMessage,
	Country,
	DeletedLayer,
	Job,
	Kind,
	Layer,
	Preset
} from '#lib/types.ts';

export const isOverdue = (layer: Layer) => daysSince(layer.updated) > FREQUENCIES[layer.freq].days;

/** Everything the panels, the globe and the assistant share. */
export class GlobeState {
	layers = $state<Layer[]>(structuredClone(SAMPLE_LAYERS));
	deleted = $state<DeletedLayer[]>(structuredClone(SAMPLE_DELETED));
	presets = $state<Preset[]>(structuredClone(SAMPLE_PRESETS));
	jobs = $state<Job[]>(structuredClone(SAMPLE_JOBS));
	chat = $state<ChatMessage[]>(structuredClone(SAMPLE_CHAT));

	/** Whether our own judgments are shown at all. */
	showJudgments = $state(true);

	country = $state.raw<Country>(TURKIYE);
	cardOpen = $state(true);

	#seq = 0;

	onLayers = $derived(this.layers.filter((l) => l.on));

	/** Rows of the country card: visible layers in category order, with this country's value. */
	cardRows = $derived.by(() => {
		const values = COUNTRY_VALUES[this.country.id] ?? {};
		return CATEGORIES.flatMap((c) =>
			this.onLayers
				.filter((l) => l.cat === c.id && !this.isLocked(l))
				.map((layer) => ({ layer, value: values[layer.id] }))
		);
	});

	/** A judgment can't be shown while our judgments are switched off. */
	isLocked(layer: Layer) {
		return !this.showJudgments && layer.kind === 'judgment';
	}

	selectCountry(country: Country) {
		this.country = country;
		this.cardOpen = true;
	}

	deleteLayer(layer: Layer) {
		this.layers = this.layers.filter((l) => l.id !== layer.id);
		this.deleted.unshift({ ...layer, deletedOn: 'today' });
	}

	restoreLayer({ deletedOn: _, ...layer }: DeletedLayer) {
		this.deleted = this.deleted.filter((l) => l.id !== layer.id);
		this.layers.push({ ...layer, on: false });
	}

	purgeLayer(id: string) {
		this.deleted = this.deleted.filter((l) => l.id !== id);
	}

	purgeAll() {
		this.deleted = [];
	}

	/** Ids of a preset's layers that still exist. */
	presetLayerIds(preset: Preset) {
		const wanted = preset.layers;
		if (!Array.isArray(wanted)) {
			return this.layers.filter((l) => l.kind === wanted.kind).map((l) => l.id);
		}
		return wanted.filter((id) => this.layers.some((l) => l.id === id));
	}

	isPresetActive(preset: Preset) {
		const ids = new Set(this.presetLayerIds(preset));
		return (
			ids.size > 0 && ids.size === this.onLayers.length && this.onLayers.every((l) => ids.has(l.id))
		);
	}

	applyPreset(preset: Preset) {
		const ids = new Set(this.presetLayerIds(preset));
		for (const layer of this.layers) layer.on = ids.has(layer.id);
	}

	savePreset(name: string) {
		this.presets.push({
			id: this.#nextId('preset'),
			name,
			desc: 'Saved today.',
			layers: this.onLayers.map((l) => l.id),
			custom: true
		});
	}

	deletePreset(id: string) {
		this.presets = this.presets.filter((p) => p.id !== id);
	}

	addJob(name: string, cat: CategoryId, kind: Kind) {
		this.jobs.push({ id: this.#nextId('layer'), name, cat, kind, stage: 0 });
	}

	/**
	 * Moves every job one stage on and turns finished ones into layers.
	 * Simulated: nothing is scraped yet, so a new layer has no values for any country.
	 */
	advanceJobs() {
		if (this.jobs.every((j) => j.demo)) return;
		const finished = this.jobs.filter((j) => !j.demo && j.stage === JOB_STAGES.length - 1);
		this.jobs = this.jobs
			.filter((j) => !finished.includes(j))
			.map((j) => (j.demo ? j : { ...j, stage: j.stage + 1 }));
		for (const { id, name, cat, kind } of finished) {
			this.layers.push({
				id,
				name,
				cat,
				kind,
				desc: `Added by the assistant from your description: “${name}”.`,
				src: 'Sources found while scraping',
				freq: 'monthly',
				updated: todayIso(),
				on: true
			});
		}
	}

	/** Placeholder reply until the assistant is connected to the facts table. */
	ask(text: string) {
		this.chat.push(
			{ role: 'user', text },
			{
				role: 'assistant',
				lines: [
					{
						kind: null,
						text: 'Design placeholder: the answer will come from the facts table, with every claim tagged and sourced.'
					}
				]
			}
		);
	}

	#nextId(prefix: string) {
		return `${prefix}-${++this.#seq}`;
	}
}

export const [getGlobeState, setGlobeState] = createContext<GlobeState>();
