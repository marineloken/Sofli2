import {
	ArcType,
	Cartesian3,
	Cartographic,
	CesiumWidget,
	Color,
	ColorGeometryInstanceAttribute,
	Ellipsoid,
	EllipsoidalOccluder,
	GeometryInstance,
	Material,
	Math as CesiumMath,
	PerInstanceColorAppearance,
	PerspectiveFrustum,
	PolygonGeometry,
	PolygonHierarchy,
	PolylineCollection,
	PolylineColorAppearance,
	PolylineGeometry,
	Primitive,
	SceneTransforms,
	ScreenSpaceEventHandler,
	ScreenSpaceEventType,
	type Cartesian2
} from 'cesium';
import type { Position } from 'geojson';
import type { Country } from '#lib/types.ts';
import { loadBorders } from './borders.ts';

const COLORS = {
	space: Color.fromCssColorString('#0c1116'),
	ocean: Color.fromCssColorString('#111a23'),
	rim: Color.fromCssColorString('#2d3848'),
	graticule: Color.fromCssColorString('#1f2a37'),
	border: Color.fromCssColorString('#2d3848'),
	land: Color.fromCssColorString('#1c2430'),
	hover: Color.fromCssColorString('#263040'),
	selected: Color.fromCssColorString('#2b4f54')
};

/** Heights in metres that keep the layers apart in the depth buffer; invisible at this scale. */
const HEIGHT = { graticule: 0, land: 2000, border: 5000 };

/** Angular radius of the globe at the opening camera distance. Small, so it reads as a flat disc. */
const HOME_ANGLE = CesiumMath.toRadians(9);
const HOME_DISTANCE = Ellipsoid.WGS84.maximumRadius / Math.sin(HOME_ANGLE);
const HOME = { lon: 22, lat: 24 };

export interface ScreenPoint {
	x: number;
	y: number;
}

export interface GlobeSceneOptions {
	/** Where CesiumJS finds its workers and assets. */
	baseUrl: string;
	onselect: (country: Country) => void;
	/** Runs after every drawn frame, when pins may need to move. */
	onframe: () => void;
}

export type GlobeScene = Awaited<ReturnType<typeof createGlobeScene>>;

const toCartesians = (ring: Position[], height: number) =>
	ring.map(([lon, lat]) => Cartesian3.fromDegrees(lon, lat, height));

function polygonGeometry([outer, ...holes]: Position[][]) {
	// The atlas stores Antarctica inside out: the pole as its outline, the coast as a hole in it.
	const polar = outer.every(([, lat]) => lat < -89.99);
	const [outline, cutouts] = polar ? [holes[0], []] : [outer, holes];
	return new PolygonGeometry({
		polygonHierarchy: new PolygonHierarchy(
			toCartesians(outline, 0),
			cutouts.map((ring) => new PolygonHierarchy(toCartesians(ring, 0)))
		),
		height: HEIGHT.land,
		// Borders along a parallel are rhumb lines, but those never arrive at a pole.
		arcType: polar ? ArcType.GEODESIC : ArcType.RHUMB,
		vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT
	});
}

function lineInstances(lines: Position[][], width: number, height: number, color: Color) {
	return lines.map(
		(line) =>
			new GeometryInstance({
				geometry: new PolylineGeometry({
					positions: toCartesians(line, height),
					width,
					arcType: ArcType.RHUMB,
					vertexFormat: PolylineColorAppearance.VERTEX_FORMAT
				}),
				attributes: { color: ColorGeometryInstanceAttribute.fromColor(color) }
			})
	);
}

function graticuleLines(step = 30) {
	const lines: Position[][] = [];
	const range = (from: number, to: number, by: number) =>
		Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by);
	for (const lon of range(-180, 180 - step, step)) {
		lines.push(range(-90, 90, 5).map((lat) => [lon, lat]));
	}
	for (const lat of range(-90 + step, 90 - step, step)) {
		lines.push(range(-180, 180, 5).map((lon) => [lon, lat]));
	}
	return lines;
}

/**
 * The globe's visible edge from the camera: a circle, once the ellipsoid is scaled to a sphere.
 * Drawn a little closer to the camera, which looks the same but keeps the surface from hiding it.
 */
function horizon(camera: Cartesian3, segments = 180) {
	const { radii, oneOverRadii } = Ellipsoid.WGS84;
	const eye = Cartesian3.multiplyComponents(camera, oneOverRadii, new Cartesian3());
	const distance = Cartesian3.magnitude(eye);
	const axis = Cartesian3.normalize(eye, new Cartesian3());
	const u = Cartesian3.normalize(
		Cartesian3.cross(axis, Cartesian3.mostOrthogonalAxis(axis, new Cartesian3()), new Cartesian3()),
		new Cartesian3()
	);
	const v = Cartesian3.cross(axis, u, new Cartesian3());
	const radius = Math.sqrt(1 - 1 / distance ** 2);
	return Array.from({ length: segments + 1 }, (_, i) => {
		const angle = (i / segments) * CesiumMath.TWO_PI;
		const a = Math.cos(angle) * radius;
		const b = Math.sin(angle) * radius;
		const edge = new Cartesian3(
			(axis.x / distance + a * u.x + b * v.x) * radii.x,
			(axis.y / distance + a * u.y + b * v.y) * radii.y,
			(axis.z / distance + a * u.z + b * v.z) * radii.z
		);
		return Cartesian3.lerp(edge, camera, 0.05, edge);
	});
}

export async function createGlobeScene(
	host: HTMLElement,
	{ baseUrl, onselect, onframe }: GlobeSceneOptions
) {
	window.CESIUM_BASE_URL = baseUrl;
	const { countries, lines } = await loadBorders();

	const widget = new CesiumWidget(host, {
		// Plain ellipsoid with our own shapes: no imagery, no terrain, no Cesium ion account.
		// If ion assets are ever added, show the credits again, as their terms require.
		baseLayer: false,
		creditContainer: document.createElement('div'),
		skyBox: false,
		skyAtmosphere: false,
		scene3DOnly: true,
		useBrowserRecommendedResolution: false,
		requestRenderMode: true,
		maximumRenderTimeChange: Infinity
	});

	const { scene, camera, canvas } = widget;
	scene.backgroundColor = COLORS.space;
	scene.globe.baseColor = COLORS.ocean;
	scene.globe.showGroundAtmosphere = false;
	scene.fog.enabled = false;

	const controls = scene.screenSpaceCameraController;
	controls.enableTilt = false;
	controls.enableLook = false;
	controls.minimumZoomDistance = 5e5;
	controls.maximumZoomDistance = HOME_DISTANCE * 1.5;

	camera.setView({
		destination: Cartesian3.fromDegrees(
			HOME.lon,
			HOME.lat,
			HOME_DISTANCE - Ellipsoid.WGS84.maximumRadius
		)
	});

	// One instance per polygon, so a country made of islands has several.
	const nameOf = new Map<string, string>();
	const instanceIds = new Map<string, string[]>();
	const countryOf = new Map<string, string>();
	const landInstances = countries.flatMap(({ id, name, polygons }) => {
		// Australia's outlying islands share its code; keep the first, which is the country itself.
		if (!nameOf.has(id)) nameOf.set(id, name);
		return polygons.map((polygon) => {
			const siblings = instanceIds.get(id) ?? [];
			const instanceId = `${id}/${siblings.length}`;
			instanceIds.set(id, [...siblings, instanceId]);
			countryOf.set(instanceId, id);
			return new GeometryInstance({
				id: instanceId,
				geometry: polygonGeometry(polygon),
				attributes: { color: ColorGeometryInstanceAttribute.fromColor(COLORS.land) }
			});
		});
	});

	const lineAppearance = () => new PolylineColorAppearance({ translucent: false });
	scene.primitives.add(
		new Primitive({
			geometryInstances: lineInstances(graticuleLines(), 1, HEIGHT.graticule, COLORS.graticule),
			appearance: lineAppearance(),
			allowPicking: false
		})
	);
	const land: Primitive = scene.primitives.add(
		new Primitive({
			geometryInstances: landInstances,
			// Not `closed`, which would cull Antarctica: Cesium triangulates it facing inwards.
			appearance: new PerInstanceColorAppearance({ flat: true, translucent: false })
		})
	);
	scene.primitives.add(
		new Primitive({
			geometryInstances: lineInstances(lines, 1, HEIGHT.border, COLORS.border),
			appearance: lineAppearance(),
			allowPicking: false
		})
	);
	const rim = (scene.primitives.add(new PolylineCollection()) as PolylineCollection).add({
		width: 1.5,
		material: Material.fromType('Color', { color: COLORS.rim })
	});

	let selected: string | undefined;
	let hovered: string | undefined;
	let destroyed = false;

	/** Colours as last sent to the GPU, so only countries that changed are touched. */
	const painted = new Map<string, Color>();

	function paint() {
		if (!land.ready) return;
		const wanted = new Map<string, Color>();
		if (hovered) wanted.set(hovered, COLORS.hover);
		if (selected) wanted.set(selected, COLORS.selected);
		for (const id of new Set([...painted.keys(), ...wanted.keys()])) {
			const color = wanted.get(id);
			if (painted.get(id) === color) continue;
			for (const instanceId of instanceIds.get(id) ?? []) {
				const attributes = land.getGeometryInstanceAttributes(instanceId);
				if (attributes) {
					attributes.color = ColorGeometryInstanceAttribute.toValue(color ?? COLORS.land);
				}
			}
			if (color) painted.set(id, color);
			else painted.delete(id);
		}
	}

	const lastEye = new Cartesian3();
	scene.preRender.addEventListener(() => {
		paint();
		if (!Cartesian3.equals(lastEye, camera.positionWC)) {
			Cartesian3.clone(camera.positionWC, lastEye);
			rim.positions = horizon(lastEye);
		}
	});
	scene.postRender.addEventListener(onframe);

	const countryAt = (position: Cartesian2) => countryOf.get(scene.pick(position)?.id);

	const input = new ScreenSpaceEventHandler(canvas);
	input.setInputAction(({ position }: ScreenSpaceEventHandler.PositionedEvent) => {
		const id = countryAt(position);
		const point = camera.pickEllipsoid(position);
		if (!id || !point) return;
		const { longitude, latitude } = Cartographic.fromCartesian(point);
		onselect({
			id,
			name: nameOf.get(id)!,
			lon: CesiumMath.toDegrees(longitude),
			lat: CesiumMath.toDegrees(latitude)
		});
	}, ScreenSpaceEventType.LEFT_CLICK);

	function hover(id: string | undefined) {
		if (id === hovered) return;
		hovered = id;
		canvas.style.cursor = id ? 'pointer' : '';
		scene.requestRender();
	}

	// Picking draws the scene once more, so look at most once per frame, and never mid-drag.
	let pointer: Cartesian2 | undefined;
	input.setInputAction(({ endPosition }: ScreenSpaceEventHandler.MotionEvent) => {
		const scheduled = pointer !== undefined;
		pointer = endPosition.clone();
		if (scheduled) return;
		requestAnimationFrame(() => {
			if (!destroyed && pointer) hover(countryAt(pointer));
			pointer = undefined;
		});
	}, ScreenSpaceEventType.MOUSE_MOVE);
	canvas.addEventListener('mouseleave', () => hover(undefined));

	return {
		select(id: string) {
			selected = id;
			scene.requestRender();
		},

		/**
		 * Sets the field of view so the globe has the given radius in CSS pixels at the opening
		 * distance, whatever the size of the canvas. Zooming by hand still works on top of that.
		 */
		fit(width: number, height: number, radius: number) {
			// Cesium's fov is the angle across the larger side.
			const halfSize = Math.max(width, height) / 2;
			(camera.frustum as PerspectiveFrustum).fov =
				2 * Math.atan((halfSize * Math.tan(HOME_ANGLE)) / radius);
			scene.requestRender();
		},

		/** Position on the canvas in CSS pixels, or undefined when it is behind the globe. */
		project(lon: number, lat: number): ScreenPoint | undefined {
			const point = Cartesian3.fromDegrees(lon, lat);
			if (!new EllipsoidalOccluder(Ellipsoid.WGS84, camera.positionWC).isPointVisible(point)) {
				return undefined;
			}
			return SceneTransforms.worldToWindowCoordinates(scene, point);
		},

		destroy() {
			destroyed = true;
			input.destroy();
			widget.destroy();
		}
	};
}
