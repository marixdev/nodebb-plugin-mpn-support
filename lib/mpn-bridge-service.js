'use strict';

// The account identity is supplied by verified Community activation, never by a request body.
const error = (status, message) => Object.assign(new Error(message), { status });
const idPattern = /^[a-f0-9]{64}$/;
const tidPattern = /^[1-9][0-9]{0,14}$/;
const checkIdentity = identity => {
	if (!identity || !Number.isSafeInteger(identity.uid) || identity.uid <= 0 || !idPattern.test(identity.id)) throw error(401, 'Invalid device');
};
const text = (value, limit) => {
	if (typeof value !== 'string' || !value.trim() || value.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) throw error(400, 'Invalid support message');
	return value.trim();
};
function createService(adapter) {
	async function own(identity, tid) {
		checkIdentity(identity);
		if (!tidPattern.test(String(tid))) throw error(404, 'Ticket not found');
		const ticket = await adapter.get(String(tid));
		if (!ticket || Number(ticket.owner) !== identity.uid || ticket.license !== identity.id || !ticket.private || ticket.deleted) throw error(404, 'Ticket not found');
		return ticket;
	}
	return {
		async create(identity, input) {
			checkIdentity(identity);
			const title = text(input?.title, 160);
			const content = text(input?.content, 8000);
			if (!/^[a-f0-9]{32}$/.test(input?.requestId || '')) throw error(400, 'Invalid request ID');
			return await adapter.create(identity, { title, content, requestId: input.requestId });
		},
		async list(identity, page = 0) {
			checkIdentity(identity);
			if (!Number.isInteger(page) || page < 0 || page > 1000) throw error(400, 'Invalid page');
			const result = [];
			for (const tid of await adapter.list(identity, page)) {
				try {
					const { title, status, locked } = await own(identity, tid);
					result.push({ tid: String(tid), title, status, locked });
				} catch (err) { if (err.status !== 404) throw err; }
			}
			return result;
		},
		async read(identity, tid, page = 0) {
			if (!Number.isInteger(page) || page < 0 || page > 1000) throw error(400, 'Invalid page');
			const { title, status, locked } = await own(identity, tid);
			// Adapter only returns visible ordinary posts, never internal notes.
			const posts = await adapter.posts(String(tid), page);
			return { tid: String(tid), title, status, locked, posts };
		},
		async reply(identity, tid, input) {
			const ticket = await own(identity, tid);
			if (ticket.locked) throw error(409, 'Ticket is locked');
			return await adapter.reply(String(tid), text(input?.content, 8000));
		},
	};
}
module.exports = { createService };
