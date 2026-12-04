// Shorthands for hand-authored picture scenes (see scripts/apply-pics.mjs).
// t(icon, label, at, extra): a picture tile. extra = 1 → accent, or an object merged in.
export const t = (icon, label, at, extra) => ({icon, ...(label ? {label} : {}), ...(at ? {at} : {}), ...(extra === 1 ? {accent: true} : extra ?? {})});
// w(text, at, accent): a kinetic keyword for the hook
export const w = (text, at, accent) => ({text, at, ...(accent ? {accent: true} : {})});
// badge(icon, label, at, x, y, accent)
export const b = (icon, label, at, x, y, accent) => ({icon, label, at, x, y, ...(accent ? {accent: true} : {})});
// column group: g(icon, label, at, subs, accent)
export const g = (icon, label, at, subs, accent) => ({icon, label, at, subs, ...(accent ? {accent: true} : {})});
// recap row: r(icons, label, at)
export const r = (icons, label, at) => ({icons: [].concat(icons), label, at});
// pyramid item: py(icon, label, note, at)
export const py = (icon, label, note, at) => ({icon, label, note, at});
// common scene builders
export const hook = (main, badges, words) => ({type: 'hook', main, badges, words});
export const title = () => ({type: 'title'}); // icons filled from section icons
export const outro = (icon) => ({type: 'outro', icon});
export const KEEP = null; // keep the original scene (e.g. charts)
