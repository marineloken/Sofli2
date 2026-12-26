const DAY = 864e5;
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export const todayIso = () => new Date().toISOString().slice(0, 10);

/** 2026-12-06 → 6 Dec */
export const formatDay = (iso: string) =>
	`${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;

export const daysSince = (iso: string) =>
	Math.max(0, Math.round((Date.parse(todayIso()) - Date.parse(iso)) / DAY));

export const formatAge = (days: number) =>
	days === 0 ? 'today' : days === 1 ? '1 day ago' : `${days} days ago`;
