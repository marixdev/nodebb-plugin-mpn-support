'use strict';

const db = nodebb.require('./src/database');
const user = nodebb.require('./src/user');
const groups = nodebb.require('./src/groups');
const privileges = nodebb.require('./src/privileges');
const topics = nodebb.require('./src/topics');
const posts = nodebb.require('./src/posts');
const nconf = nodebb.require('nconf');
const settings = require('./settings');
const tickets = require('./tickets');
const { createService } = require('./mpn-bridge-service');
const { buildAccountPortal } = require('./mpn-account-portal');
const { portalLabels } = require('./mpn-portal-labels');
const cid = Number(process.env.MPN_SUPPORT_CID);
const bridgeUid = Number(process.env.MPN_SUPPORT_BRIDGE_UID);
const prefix = 'mpn:support:';
const error = (status, message) => Object.assign(new Error(message), { status });
// Native anti-spam checks run before topics/posts are persisted. Expose a
// retryable error rather than an internal server error, without disabling them.
const nativeDelay = err => /^\[\[error:(?:too-many-posts(?:-newbie(?:-minutes)?)?|user-too-new),/.test(err?.message || '');
const retryError = () => error(429, 'Please wait before sending another support message.');
const idsOK = Number.isSafeInteger(cid) && cid > 0 && Number.isSafeInteger(bridgeUid) && bridgeUid > 0;
const index = identity => `${prefix}owner:${identity.uid}:${identity.id}`;

async function assertPrivate() {
	if (!idsOK || !await settings.isTicketCid(cid) || !await user.exists(bridgeUid) || await user.isAdministrator(bridgeUid) || await user.bans.isBanned(bridgeUid)) throw error(503, 'Private support unavailable');
	const conf = await settings.get();
	const staff = new Set(['administrators']);
	if (conf.allowGlobalMods) staff.add(groups.GLOBAL_MODERATORS);
	// Require a staff-only category. Check every direct category privilege membership, not just a hidden category or guest badge.
	const keys = await privileges.categories.getPrivilegeList();
	const members = await groups.getMembersOfGroups(keys.map(key => `cid:${cid}:privileges:${key}`));
	for (let i = 0; i < keys.length; i++) {
		if (keys[i].startsWith('groups:')) {
			if (members[i].some(name => !staff.has(name))) throw error(503, 'Private support category is not isolated');
		} else if (members[i].some(uid => Number(uid) !== bridgeUid)) {
			throw error(503, 'Private support category is not isolated');
		}
	}
	const permitted = await privileges.categories.can(['topics:create', 'topics:read', 'topics:reply'], cid, bridgeUid);
	if (!permitted.every(Boolean)) throw error(503, 'Support bridge is not configured');
}
const service = createService({
	async create(identity, input) {
		const key = `${index(identity)}:request:${input.requestId}`;
		let prior = await db.getObjectField(key, 'tid');
		if (prior) return { tid: String(prior) };
		// Atomic across workers; a crash leaves the request pending instead of silently duplicating it.
		if (await db.incrObjectField(key, 'claim') !== 1) throw error(409, 'Support request already processing');
		let result;
		try {
			result = await topics.post({ uid: bridgeUid, cid, title: input.title, content: input.content, tags: [] });
		} catch (err) {
			// Only a known native pre-write rejection is safe to release.
			if (!nativeDelay(err)) throw err;
			await db.deleteObjectField(key, 'claim');
			throw retryError();
		}
		const tid = result.topicData.tid;
		await db.setObject(`topic:${tid}`, { mpnOwnerUid: identity.uid, mpnLicenseId: identity.id });
		if (!await tickets.isTicket(tid)) await tickets.makeTicket(tid, { status: 'new', uid: bridgeUid, silent: true });
		await db.sortedSetAdd(index(identity), Date.now(), tid);
		await db.setObjectField(key, 'tid', tid);
		return { tid: String(tid) };
	},
	async get(tid) {
		const info = await topics.getTopicFields(tid, ['tid','cid','uid','mpnOwnerUid','mpnLicenseId','title','ticketStatus','isTicket','locked','deleted']);
		if (!info?.tid || Number(info.isTicket) !== 1) return null;
		return { owner: info.mpnOwnerUid, license: info.mpnLicenseId, title: info.title, status: info.ticketStatus, private: Number(info.cid) === cid && Number(info.uid) === bridgeUid, locked: Number(info.locked) === 1, deleted: Number(info.deleted) === 1 };
	},
	list: (identity, page) => db.getSortedSetRevRange(index(identity), page * 25, page * 25 + 24),
	async posts(tid, page) {
		const pids = await topics.getPids(tid);
		const data = await posts.getPostsFields(pids.slice(page*50,page*50+50), ['pid','tid','uid','content','timestamp','deleted']);
		return data.filter(post => post && String(post.tid)===tid && !Number(post.deleted)).map(post => ({ pid: String(post.pid), content: String(post.content || ''), timestamp: Number(post.timestamp), bySupport: Number(post.uid) !== bridgeUid }));
	},
	async reply(tid, content) {
		let post;
		try {
			post = await topics.reply({ tid, uid: bridgeUid, content });
		} catch (err) {
			if (nativeDelay(err)) throw retryError();
			throw err;
		}
		return { pid: String(post.pid) };
	},
});

exports.init = async ({ app }) => {
	if (!idsOK) return; // no endpoints until an audited private category is provisioned
	const base = nconf.get('relative_path') || '';
	const route = `${base}/api/mpn/v1/support`;
	const handle = fn => async (req, res) => {
		res.set('Cache-Control', 'no-store');
		try {
			if (req.method === 'POST' && !req.is('application/json')) return res.sendStatus(415);
			const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get('Authorization')||'')?.[1];
			if (!token) return res.sendStatus(401);
			const activation = nodebb.require('nodebb-plugin-mpn-activation');
			const identity = await activation.authenticateDevice(token);
			await assertPrivate();
			return res.json(await fn(identity, req));
		} catch (err) {
			return res.status(err.status||503).json({ error: err.status?err.message:'Support unavailable' });
		}
	};
	app.get(route + '/tickets', handle((identity, req) => service.list(identity, Number(req.query.page||0))));
	app.post(route + '/tickets', handle((identity, req) => service.create(identity, req.body)));
	app.get(route + '/tickets/:tid', handle((identity, req) => service.read(identity, req.params.tid, Number(req.query.page||0))));
	app.post(route + '/tickets/:tid/replies', handle((identity, req) => service.reply(identity, req.params.tid, req.body)));
};

exports.pages = async ({ router, middleware }) => {
	const routeHelpers = nodebb.require('./src/routes/helpers');
	const { generateToken } = nodebb.require('./src/middleware/csrf');
	const base = nconf.get('relative_path') || '';
	const activation = () => nodebb.require('nodebb-plugin-mpn-activation');
	const sessionIdentity = async (req, server) => {
		if (!req.loggedIn || !(Number(req.uid)>0)) throw error(401, 'Sign in required');
		await assertPrivate();
		return activation().accountIdentity(Number(req.uid), server);
	};
	async function render(req, res) {
		res.set('Cache-Control', 'no-store');
		res.set('Referrer-Policy', 'no-referrer');
		const labels = portalLabels(req.query.lang || res.locals.config?.userLang);
		const supportBase = base + '/support';
		try {
			if (!req.loggedIn || !(Number(req.uid) > 0)) throw error(401, 'Sign in required');
			if (!idsOK) return res.status(503).render('mpn-support', { title: labels.title, labels, unavailable: true });
			const uid = Number(req.uid);
			const servers = await activation().accountServers(uid);
			if (servers.length || req.params.tid || req.query.server) await assertPrivate();
			const out = await buildAccountPortal({
				uid, accountServers: servers, accountIdentity: (owner, id) => activation().accountIdentity(owner, id),
				service, base: supportBase, query: req.query, tid: req.params.tid, labels,
			});
			out.csrf = generateToken(req);
			out.requestId = require('node:crypto').randomBytes(16).toString('hex');
			return res.render('mpn-support', out);
		} catch (err) {
			if (!err.status || err.status === 503) return res.status(503).render('mpn-support', { title: labels.title, labels, unavailable: true });
			return res.status(err.status).send(err.message);
		}
	}
	routeHelpers.setupPageRoute(router,'/support',[middleware.ensureLoggedIn],render);
	routeHelpers.setupPageRoute(router,'/support/:tid',[middleware.ensureLoggedIn],render);
	const protect=[middleware.authenticateRequest,middleware.redirectToHomeIfBanned,middleware.maintenanceMode,middleware.pluginHooks,middleware.registrationComplete,middleware.ensureLoggedIn,middleware.applyCSRF];
	router.post('/support/create',...protect,routeHelpers.tryRoute(async(req,res)=>{
		const identity=await sessionIdentity(req,req.body.server);
		let result;
		try { result=await service.create(identity,req.body); } catch(err) { if(err.status===429) return res.status(429).send(err.message); throw err; }
		return res.redirect(303,`${base}/support/${result.tid}?server=${identity.id}`);
	}));
	router.post('/support/:tid/reply',...protect,routeHelpers.tryRoute(async(req,res)=>{
		const identity=await sessionIdentity(req,req.body.server);
		try { await service.reply(identity,req.params.tid,req.body); } catch(err) { if(err.status===429) return res.status(429).send(err.message); throw err; }
		return res.redirect(303,`${base}/support/${req.params.tid}?server=${identity.id}`);
	}));
};
