'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createService } = require('../lib/mpn-bridge-service');
const { buildAccountPortal } = require('../lib/mpn-account-portal');
const { portalLabels, locales } = require('../lib/mpn-portal-labels');
const a = 'a'.repeat(64), b = 'b'.repeat(64), c = 'c'.repeat(64);
const servers = [
	{ id: a, os: 'Debian', masked: '139.***.99', cdKey: 'DO-NOT-EXPOSE-A', connected: true },
	{ id: b, os: 'Alpine', masked: '192.***.12', cdKey: 'DO-NOT-EXPOSE-B', connected: false },
];
function fixture() {
	const records = {
		1: { owner: 7, license: a, title: 'Debian ticket', status: 'open', private: true },
		2: { owner: 7, license: b, title: 'Alpine ticket', status: 'new', private: true },
		3: { owner: 8, license: c, title: 'Other account ticket', status: 'new', private: true },
		4: { owner: 7, license: a, title: 'Public moved ticket', status: 'open', private: false },
		5: { owner: 7, license: a, title: 'Deleted ticket', status: 'open', private: true, deleted: true },
	};
	const service = createService({ get: async tid => records[tid], list: async () => Object.keys(records), posts: async () => [{ content: 'Visible reply' }] });
	const input = { uid: 7, accountServers: servers, accountIdentity: async (uid, id) => {
		assert.ok(uid === 7 && [a, b].includes(id));
		return { uid, id };
	}, service, base: '/forum/support', labels: portalLabels('vi') };
	return { input, service };
}
test('account overview includes every owned VPS but no foreign, moved or deleted tickets or CD keys', async () => {
	const { input } = fixture();
	const view = await buildAccountPortal(input);
	assert.equal(view.ticketGroups.length, 2);
	assert.deepEqual(view.ticketGroups.map(g => g.tickets.map(t => t.tid)), [['1'], ['2']]);
	assert.equal(view.ticketGroups[0].tickets[0].statusLabel, 'Đang xử lý');
	assert.equal(view.allSelected, true);
	assert.doesNotMatch(JSON.stringify(view), /DO-NOT-EXPOSE|Other account ticket|Public moved ticket|Deleted ticket/);
	const selected = await buildAccountPortal({ ...input, query: { server: b } });
	assert.deepEqual(selected.ticketGroups.map(g => g.tickets.map(t => t.tid)), [['2']]);
});
test('direct detail links and explicit server filter cannot disclose foreign tickets', async () => {
	const { input, service } = fixture();
	assert.equal((await buildAccountPortal({ ...input, tid: '2' })).ticket.title, 'Alpine ticket');
	for (const tid of ['3', '4', '5']) await assert.rejects(buildAccountPortal({ ...input, tid }), { status: 404 });
	await assert.rejects(buildAccountPortal({ ...input, tid: '2', query: { server: a } }), { status: 404 });
	await assert.rejects(buildAccountPortal({ ...input, query: { server: c } }), { status: 404 });
	await assert.rejects(buildAccountPortal({ ...input, uid: 0 }), { status: 401 });
	assert.equal((await service.list({ uid: 7, id: a })).length, 1);
});
test('empty state and all fourteen languages are usable', async () => {
	const { input } = fixture();
	const view = await buildAccountPortal({ ...input, accountServers: [] });
	assert.equal(view.hasServers, false);
	assert.equal(view.hasTickets, false);
	assert.equal(locales.length, 14);
	for (const locale of locales) {
		const labels = portalLabels(locale);
		assert.ok(labels.title && labels.noTickets && labels.myTickets && labels.statuses.new);
	}
	assert.equal(portalLabels('en-GB').title, portalLabels('en').title);
	assert.equal(portalLabels('zh-CN').title, portalLabels('zh').title);
});
