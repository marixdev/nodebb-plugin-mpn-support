'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {format,render}=require('../public/lib/support-editor');
test('format preserves surrounding text and selection',()=>{
 assert.deepEqual(format('abc',1,2,0),{value:'a**b**c',from:1,to:2,replacement:'**b**',cursor:[3,4]});
 assert.equal(format('hello',0,5,3).value,'```\nhello\n```');
 assert.equal(format('one\ntwo',0,7,4).value,'- one\n- two');
});
test('preview uses DOM nodes and preserves potentially dangerous markup as text',()=>{
 const doc={createElement:tag=>node(tag),createTextNode:text=>({text}),};
 function node(tag){return {tag,ownerDocument:doc,children:[],append(...items){this.children.push(...items);},replaceChildren(){this.children=[];}};}
 const root=node('div');render(root,'**bold**\n```bash\n<script>alert(1)</script>\n```\n<img onerror=alert(1)>');
 assert.equal(root.children[0].children[0].tag,'strong');
 assert.equal(root.children[1].children[0].textContent,'<script>alert(1)</script>');
 assert.equal(root.children[2].children[0].text,'<img onerror=alert(1)>');
});
