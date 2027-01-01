'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createService } = require('../lib/mpn-bridge-service');
const a={uid:7,id:'a'.repeat(64)}, b={uid:8,id:'a'.repeat(64)}, c={uid:7,id:'b'.repeat(64)};
function fixture() {
	const records=new Map([['1',{ owner:7, license:a.id, title:'Private ticket', status:'new', private:true, locked:false }],['2',{owner:8,license:a.id,title:'Other ticket',private:true}],['3',{owner:7,license:a.id,title:'Moved ticket',private:false}]]);
	let sent=[];
	const service=createService({ get:async tid=>records.get(tid), list:async()=>['1','2','3'], posts:async()=>[{content:'Visible reply'}], create:async (identity,input)=>{sent.push({identity,input});return {tid:'4'};}, reply:async(tid,content)=>{sent.push({tid,content});return {pid:'5'};} });
	return { service,records,sent };
}
test('support ownership requires account AND activation identity; moved tickets are inaccessible',async()=>{
	const { service }=fixture();
	assert.equal((await service.list(a)).length,1);
	assert.equal((await service.read(a,'1')).posts[0].content,'Visible reply');
	for(const identity of [b,c]) await assert.rejects(service.read(identity,'1'),{status:404});
	await assert.rejects(service.read(a,'3'),{status:404});
	await assert.rejects(service.reply(b,'1',{content:'abc'}),{status:404});
});
test('only explicit support fields are forwarded and locked ticket cannot be replied to',async()=>{
	const {service,records,sent}=fixture();
	await service.create(a,{title:'Issue',content:'Description',requestId:'f'.repeat(32),uid:999,password:'not sent',cid:123});
	assert.deepEqual(sent[0],{identity:a,input:{title:'Issue',content:'Description',requestId:'f'.repeat(32)}});
	await assert.rejects(service.create(a,{title:'',content:'Description'}),{status:400});
	records.get('1').locked=true;
	await assert.rejects(service.reply(a,'1',{content:'reply'}),{status:409});
});
