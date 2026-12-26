import type { Country } from '#lib/types.ts';

export const TURKIYE: Country = { id: '792', name: 'Türkiye', lon: 35, lat: 39 };

/** Countries that keep a pin on the globe because they have values to show. */
export const PINNED_COUNTRIES: Country[] = [TURKIYE];

/** Values per country (ISO numeric code), then per layer id. Anything missing shows "No data yet". */
export const COUNTRY_VALUES: Record<string, Record<string, string>> = {
	[TURKIYE.id]: {
		ssr: 'Legal since 1858',
		enf: 'High: raids on 7 LGBT groups and bars, Sep 2026',
		trans: 'Legal gender change only after surgery, from 18; care banned for minors since 2025',
		opinion:
			'Ipsos 2024: 37% back same-sex marriage. World Values Survey 2022: 78% say never justifiable',
		qstory:
			'Bad: at least 112 arrested in Sep 2026 raids. Good: top court upholds gender reassignment law, Dec 2026',
		leave: '24 weeks maternity, 10 days paternity, from 1 May 2026',
		motive: 'Birth rate',
		kosovo: 'Recognises Kosovo (2008)',
		constit: 'Article 42: only Turkish may be taught as a mother tongue',
		rhetoric: '“Terrorism-free Turkey” framing of the Kurdish peace process',
		members: 'Council of Europe, OIC, NATO, G20, EU candidate',
		l53: 'Did not vote',
		expected: 'Expected yes, did not vote: outlier'
	}
};
