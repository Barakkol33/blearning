// Inside an area the sidebar shows only that area, opened; the home page keeps the full list.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

type Entry = { type: 'link'; isCurrent: boolean } | { type: 'group'; entries: Entry[]; collapsed: boolean };
const containsCurrent = (e: Entry): boolean => (e.type === 'link' ? e.isCurrent : e.entries.some(containsCurrent));
// Open the groups on the way to the current page.
const openPath = (e: Entry): Entry =>
	e.type === 'group' && containsCurrent(e) ? { ...e, collapsed: false, entries: e.entries.map(openPath) } : e;

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const sidebar = route.sidebar as Entry[];
	const area = sidebar.find(containsCurrent);
	if (!area) return;
	route.sidebar = [openPath(area)] as typeof route.sidebar;
});
