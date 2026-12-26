# Sofli2

An interactive globe for geopolitics: toggle layers on queer rights, women's equality, stateless
nations and alignments, and click a country to see its values. Built with SvelteKit and CesiumJS.

```sh
npm install
npm run dev
```

`npm run check` type-checks and `npm run build` makes a production build. Before deploying, swap
`adapter-auto` in `vite.config.ts` for [the adapter of your host](https://svelte.dev/docs/kit/adapters).

## Layout

| Path                        | What it holds                                                           |
| --------------------------- | ----------------------------------------------------------------------- |
| `src/lib/state.svelte.ts`   | All shared state and the actions on it                                  |
| `src/lib/data/sample.ts`    | Sample layers, presets, jobs and chat, until there is a backend         |
| `src/lib/data/countries.ts` | Values per country and layer (only Türkiye so far)                      |
| `src/lib/data/catalog.ts`   | Project name, categories, update frequencies, job stages                |
| `src/lib/globe/`            | The CesiumJS scene and the country borders; nothing else touches Cesium |
| `src/lib/components/`       | The panels                                                              |

## Globe

The globe draws its own shapes on a plain ellipsoid, so it needs no Cesium ion token and makes no
requests to other sites. `vite.config.ts` copies Cesium's workers and assets to `static/cesium`.

Borders come from [Natural Earth](https://www.naturalearthdata.com/) through `world-atlas`. They show
de facto control, so places such as Kosovo, Western Sahara, Somaliland and Northern Cyprus are drawn
separately.
