import type { ChatMessage, DeletedLayer, Job, Layer, Preset } from '#lib/types.ts';

// Sample content from the design. It stands in for the facts table until there is a backend.

export const SAMPLE_LAYERS: Layer[] = [
	{
		id: 'ssr',
		cat: 'queer',
		name: 'Same-sex relations',
		kind: 'fact',
		desc: 'Legal or criminalised, maximum penalty, year of change.',
		src: 'ILGA World Database, Human Dignity Trust',
		freq: 'monthly',
		updated: '2026-12-12',
		on: true
	},
	{
		id: 'enf',
		cat: 'queer',
		name: 'Enforcement',
		kind: 'judgment',
		desc: 'Score built from arrests, prosecutions and raids in the last 3 years.',
		src: 'Human Dignity Trust, Human Rights Watch, Amnesty',
		freq: 'weekly',
		updated: '2026-12-22',
		on: true
	},
	{
		id: 'trans',
		cat: 'queer',
		name: 'Trans status',
		kind: 'fact',
		desc: 'Legal gender change, its conditions, and rules on gender-affirming care.',
		src: 'Equaldex, ILGA World',
		freq: 'monthly',
		updated: '2026-12-12',
		on: true
	},
	{
		id: 'prot',
		cat: 'queer',
		name: 'Protections and recognition',
		kind: 'fact',
		desc: 'Anti-discrimination law, partnerships or marriage, “propaganda” bans.',
		src: 'ILGA World, Equaldex',
		freq: 'monthly',
		updated: '2026-12-12',
		on: false
	},
	{
		id: 'opinion',
		cat: 'queer',
		name: 'Public opinion',
		kind: 'measure',
		desc: 'Each survey shown separately, with its name, year and question.',
		src: 'Equaldex (Ipsos, Pew, World Values Survey)',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'qstory',
		cat: 'queer',
		name: 'Recent stories',
		kind: 'judgment',
		desc: 'One positive and one negative story per country, expiring after 12 months.',
		src: 'Human Rights Watch, national outlets, Erasing 76 Crimes',
		freq: 'daily',
		updated: '2026-12-26',
		on: true
	},
	{
		id: 'gindex',
		cat: 'women',
		name: 'Equality indices',
		kind: 'measure',
		desc: 'Score and rank, each index shown separately.',
		src: 'UNDP Gender Inequality Index, WEF Global Gender Gap',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'legal',
		cat: 'women',
		name: 'Legal differences',
		kind: 'fact',
		desc: 'Where women and men are treated differently in law: work, pay, marriage, property, mobility.',
		src: 'World Bank Women, Business and the Law',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'leave',
		cat: 'women',
		name: 'Parental leave',
		kind: 'fact',
		desc: 'Total paid leave, weeks reserved for the father, pay rate.',
		src: 'OECD Family Database, Leave Network',
		freq: 'monthly',
		updated: '2026-12-12',
		on: true
	},
	{
		id: 'uptake',
		cat: 'women',
		name: 'Father uptake',
		kind: 'measure',
		desc: 'Share of fathers who actually take leave.',
		src: 'OECD Family Database, Leave Network',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'paygap',
		cat: 'women',
		name: 'Pay gap',
		kind: 'measure',
		desc: 'Gender pay gap, with year and method.',
		src: 'ILO, OECD',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'motive',
		cat: 'women',
		name: 'Motive tag',
		kind: 'judgment',
		desc: 'Why a policy exists, as the government frames it: equality, birth rate, religion.',
		src: 'Official statements, news',
		freq: 'weekly',
		updated: '2026-12-22',
		on: true
	},
	{
		id: 'nations',
		cat: 'nations',
		name: 'Nations within the borders',
		kind: 'measure',
		desc: 'Groups such as Kurds, Catalans or Sahrawis, with their autonomy, language rights and political access.',
		src: 'UNPO, Ethnic Power Relations (ETH Zurich)',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'kosovo',
		cat: 'nations',
		name: 'Kosovo test',
		kind: 'fact',
		desc: 'Recognises Kosovo or not.',
		src: 'Kosovo recognition lists',
		freq: 'monthly',
		updated: '2026-12-12',
		on: true
	},
	{
		id: 'constit',
		cat: 'nations',
		name: 'Constitutional wording',
		kind: 'fact',
		desc: 'Unity and single-language clauses, quoted.',
		src: 'Constitute Project',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: true
	},
	{
		id: 'rhetoric',
		cat: 'nations',
		name: 'Political rhetoric',
		kind: 'judgment',
		desc: 'Curated quotes, tagged: terror framing, refusing a name, recognising a nation.',
		src: 'News, parliamentary records',
		freq: 'weekly',
		updated: '2026-12-22',
		on: false
	},
	{
		id: 'members',
		cat: 'align',
		name: 'Memberships',
		kind: 'fact',
		desc: 'OIC, African Union, EU and candidates, Council of Europe, CARICOM, ASEAN, G77.',
		src: 'Each organisation’s member list',
		freq: 'monthly',
		updated: '2026-11-10',
		on: true
	},
	{
		id: 'unroles',
		cat: 'align',
		name: 'Current UN roles',
		kind: 'fact',
		desc: 'Security Council seat, committee officer posts.',
		src: 'UN Security Council and General Assembly pages',
		freq: 'monthly',
		updated: '2026-12-12',
		on: false
	},
	{
		id: 'deps',
		cat: 'align',
		name: 'Dependencies',
		kind: 'measure',
		desc: 'Largest aid donors and trade partners, development bank memberships.',
		src: 'OECD aid statistics, UN Comtrade',
		freq: 'quarterly',
		updated: '2026-10-01',
		on: false
	},
	{
		id: 'l53',
		cat: 'align',
		name: 'UN vote: A/C.3/81/L.53',
		kind: 'fact',
		desc: 'Third Committee, 13 Nov 2026: amendment to remove sexual orientation and gender identity, rejected 69 to 74.',
		src: 'UN press release, UN Web TV voting board',
		freq: 'off',
		updated: '2026-11-13',
		on: true
	},
	{
		id: 'expected',
		cat: 'align',
		name: 'Expected vs actual vote',
		kind: 'judgment',
		desc: 'Prediction from law, blocs, neighbours and dependencies, with outliers highlighted.',
		src: 'Built from the other layers',
		freq: 'off',
		updated: '2026-11-13',
		on: false
	}
];

export const SAMPLE_DELETED: DeletedLayer[] = [
	{
		id: 'usadv',
		cat: 'queer',
		name: 'Travel advisory (US only)',
		kind: 'measure',
		desc: 'Replaced by the advisory panel.',
		src: 'US State Department',
		freq: 'weekly',
		updated: '2026-12-18',
		on: false,
		deletedOn: '18 Dec 2026'
	},
	{
		id: 'pride',
		cat: 'queer',
		name: 'Pride events (draft)',
		kind: 'fact',
		desc: 'Draft layer.',
		src: 'News',
		freq: 'monthly',
		updated: '2026-12-20',
		on: false,
		deletedOn: '21 Dec 2026'
	}
];

export const SAMPLE_PRESETS: Preset[] = [
	{
		id: 'travel',
		name: 'Traveller mode',
		desc: 'What a queer woman should check before a trip.',
		layers: ['ssr', 'enf', 'trans', 'prot', 'opinion', 'qstory', 'legal'],
		custom: false
	},
	{
		id: 'outliers',
		name: 'UN vote outliers',
		desc: 'Who broke from their bloc on L.53, and what might explain it.',
		layers: ['l53', 'expected', 'members', 'deps', 'ssr'],
		custom: false
	},
	{
		id: 'nations',
		name: 'Stateless nations',
		desc: 'How states treat the nations inside their borders.',
		layers: ['nations', 'kosovo', 'constit', 'rhetoric', 'members'],
		custom: false
	},
	{
		id: 'women',
		name: 'Women’s equality',
		desc: 'Laws, leave, pay and the motives behind them.',
		layers: ['gindex', 'legal', 'leave', 'uptake', 'paygap', 'motive'],
		custom: false
	},
	{
		id: 'facts',
		name: 'Facts only',
		desc: 'Every fact layer, with no outside measures or judgments.',
		layers: { kind: 'fact' },
		custom: false
	},
	{
		id: 'tr',
		name: 'Türkiye deep dive',
		desc: 'Saved 20 Dec.',
		layers: [
			'ssr',
			'enf',
			'trans',
			'qstory',
			'leave',
			'motive',
			'kosovo',
			'constit',
			'members',
			'l53'
		],
		custom: true
	}
];

export const SAMPLE_JOBS: Job[] = [
	{
		id: 'jobdemo',
		name: 'Abortion law',
		cat: 'women',
		kind: 'fact',
		stage: 1,
		demo: true,
		detail: 'Reading country pages · 112 of 193'
	}
];

export const SAMPLE_CHAT: ChatMessage[] = [
	{ role: 'user', text: 'Why didn’t Benin vote on L.53?' },
	{
		role: 'assistant',
		lines: [
			{
				kind: 'fact',
				text: 'Benin has been an OIC member since 1982, the bloc that tabled the amendment.'
			},
			{
				kind: 'fact',
				text: 'Same-sex relations are legal there; the 2018 penal code kept them legal.'
			},
			{ kind: 'fact', text: 'Togo, Nigeria, Burkina Faso and Niger all criminalise them.' },
			{
				kind: 'judgment',
				text: 'Staying out avoided contradicting its own law or its neighbours. It may also simply have been absent.'
			}
		]
	}
];
