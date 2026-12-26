import type { MultiPolygon, Polygon, Position } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import bordersUrl from 'world-atlas/countries-50m.json?url';

type WorldAtlas = Topology<{ countries: GeometryCollection<{ name: string }> }>;

export interface CountryShape {
	id: string;
	name: string;
	/** Each polygon is an outer ring followed by its holes. */
	polygons: Position[][][];
}

/** Natural Earth shortens long names to fit on a map, and lags behind on a few renames. */
const FULL_NAMES: Record<string, string> = {
	'Antigua and Barb.': 'Antigua and Barbuda',
	'Ashmore and Cartier Is.': 'Ashmore and Cartier Islands',
	'Bosnia and Herz.': 'Bosnia and Herzegovina',
	'Br. Indian Ocean Ter.': 'British Indian Ocean Territory',
	'British Virgin Is.': 'British Virgin Islands',
	'Cayman Is.': 'Cayman Islands',
	'Central African Rep.': 'Central African Republic',
	'Cook Is.': 'Cook Islands',
	"Côte d'Ivoire": 'Côte d’Ivoire',
	'Dem. Rep. Congo': 'Democratic Republic of the Congo',
	'Dominican Rep.': 'Dominican Republic',
	'Eq. Guinea': 'Equatorial Guinea',
	eSwatini: 'Eswatini',
	'Faeroe Is.': 'Faroe Islands',
	'Falkland Is.': 'Falkland Islands',
	'Fr. Polynesia': 'French Polynesia',
	'Fr. S. Antarctic Lands': 'French Southern and Antarctic Lands',
	'Heard I. and McDonald Is.': 'Heard Island and McDonald Islands',
	'Indian Ocean Ter.': 'Australian Indian Ocean Territories',
	Macedonia: 'North Macedonia',
	'Marshall Is.': 'Marshall Islands',
	'N. Cyprus': 'Northern Cyprus',
	'N. Mariana Is.': 'Northern Mariana Islands',
	'Pitcairn Is.': 'Pitcairn Islands',
	'S. Geo. and the Is.': 'South Georgia and the South Sandwich Islands',
	'S. Sudan': 'South Sudan',
	'Solomon Is.': 'Solomon Islands',
	'St. Kitts and Nevis': 'Saint Kitts and Nevis',
	'St. Pierre and Miquelon': 'Saint Pierre and Miquelon',
	'St. Vin. and Gren.': 'Saint Vincent and the Grenadines',
	Turkey: 'Türkiye',
	'Turks and Caicos Is.': 'Turks and Caicos Islands',
	'U.S. Virgin Is.': 'U.S. Virgin Islands',
	'W. Sahara': 'Western Sahara',
	'Wallis and Futuna Is.': 'Wallis and Futuna Islands'
};

/** The atlas is cut along the antimeridian and closed at the pole; neither is a real border. */
const onSeam = ([lon, lat]: Position) => Math.abs(lon) > 179.99 || lat < -89.99;

export async function loadBorders() {
	const response = await fetch(bordersUrl);
	if (!response.ok) throw new Error(`Could not load country borders (${response.status})`);
	const world: WorldAtlas = await response.json();

	const countries = feature(world, world.objects.countries).features.map(
		({ id, properties, geometry }): CountryShape => {
			const { type, coordinates } = geometry as Polygon | MultiPolygon;
			return {
				id: String(id ?? properties.name),
				name: FULL_NAMES[properties.name] ?? properties.name,
				polygons: type === 'Polygon' ? [coordinates] : coordinates
			};
		}
	);

	// The mesh holds every shared border once, so lines are never drawn double.
	const lines = mesh(world, world.objects.countries).coordinates.flatMap((line) => {
		const parts: Position[][] = [[]];
		line.forEach((point, i) => {
			if (i > 0 && onSeam(point) && onSeam(line[i - 1])) parts.push([]);
			parts.at(-1)!.push(point);
		});
		return parts.filter((part) => part.length > 1);
	});

	return { countries, lines };
}
