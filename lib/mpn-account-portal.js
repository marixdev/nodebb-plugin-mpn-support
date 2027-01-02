'use strict';

const idPattern = /^[a-f0-9]{64}$/;
const notFound = message => Object.assign(new Error(message), { status: 404 });

function pageNumber(value) {
	const page = Number(value || 0);
	return Number.isInteger(page) && page >= 0 && page <= 1000 ? page : 0;
}

async function buildAccountPortal({ uid, accountServers, accountIdentity, service, base, query = {}, tid, labels }) {
	if (!Number.isSafeInteger(uid) || uid <= 0) throw Object.assign(new Error('Sign in required'), { status: 401 });
	// Deliberate allowlist: activation records contain CD keys, which the support page does not need.
	const servers = accountServers.filter(s => idPattern.test(s.id)).map(s => ({
		id: s.id, os: String(s.os || ''), masked: String(s.masked || ''), connected: !!s.connected,
		href: `${base}?server=${s.id}`,
	}));
	const requested = query.server;
	let selected = requested === undefined || requested === 'all' ? null : requested;
	if (selected !== null && (typeof selected !== 'string' || !servers.some(s => s.id === selected))) {
		throw notFound('Server not found');
	}
	if (tid && !selected) selected = await service.resolveOwnedServer(uid, tid, servers.map(s => s.id));
	const page = pageNumber(query.page);
	const out = {
		title: labels.title, labels, base, hasServers: servers.length > 0,
		servers: servers.map(s => ({ ...s, selected: s.id === selected })),
		allSelected: selected === null, server: selected, action: base + '/create',
		ticketGroups: [], hasTickets: false,
	};
	const statusLabel = status => Object.hasOwn(labels.statuses, status) ? labels.statuses[status] : String(status || '');
	const ticketHref = (t, id) => `${base}/${t}?server=${id}`;
	if (tid) {
		const identity = await accountIdentity(uid, selected);
		const ticket = await service.read(identity, tid, page);
		out.ticket = { ...ticket, statusLabel: statusLabel(ticket.status) };
		out.ticketBack = `${base}?server=${selected}`;
		out.action = `${base}/${ticket.tid}/reply`;
		out.prevHref = page > 0 ? ticketHref(ticket.tid, selected) + '&page=' + (page - 1) : null;
		out.nextHref = ticket.posts.length === 50 && page < 1000 ? ticketHref(ticket.tid, selected) + '&page=' + (page + 1) : null;
		return out;
	}
	// Overview displays the latest page of each owned server, with a per-server full history link.
	// The device API remains strictly scoped to one activation credential.
	const visible = selected === null ? servers : servers.filter(s => s.id === selected);
	for (const server of visible) {
		const identity = await accountIdentity(uid, server.id);
		const currentPage = selected === null ? 0 : page;
		const result = await service.listPage(identity, currentPage);
		const tickets = result.tickets.map(t => ({
			...t, statusLabel: statusLabel(t.status), href: ticketHref(t.tid, server.id),
		}));
		if (tickets.length || result.hasNext) {
			out.ticketGroups.push({ os: server.os, masked: server.masked, href: server.href, showAll: selected === null, tickets });
			out.hasTickets ||= tickets.length > 0 || result.hasNext;
		}
		if (selected) {
			out.prevHref = page > 0 ? server.href + '&page=' + (page - 1) : null;
			out.nextHref = result.hasNext ? server.href + '&page=' + (page + 1) : null;
		}
	}
	return out;
}

module.exports = { buildAccountPortal };
