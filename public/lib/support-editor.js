'use strict';
// Shared Mini Panel support composer. Markdown stays the wire/storage format.
// Rendering creates DOM nodes, never HTML from user-supplied text.
(function () {
 const labels = {
  en:['Bold','Italic','Inline code','Code block','Bullet list','Quote','Preview','Edit'],
  vi:['In đậm','In nghiêng','Mã nội tuyến','Khối mã','Danh sách','Trích dẫn','Xem trước','Soạn thảo'],
  zh:['粗体','斜体','行内代码','代码块','列表','引用','预览','编辑'],
  ja:['太字','斜体','インラインコード','コードブロック','リスト','引用','プレビュー','編集'],
  ko:['굵게','기울임','인라인 코드','코드 블록','목록','인용','미리 보기','편집'],
  de:['Fett','Kursiv','Inline-Code','Codeblock','Liste','Zitat','Vorschau','Bearbeiten'],
  fr:['Gras','Italique','Code en ligne','Bloc de code','Liste','Citation','Aperçu','Modifier'],
  es:['Negrita','Cursiva','Código en línea','Bloque de código','Lista','Cita','Vista previa','Editar'],
  pt:['Negrito','Itálico','Código em linha','Bloco de código','Lista','Citação','Prévia','Editar'],
  id:['Tebal','Miring','Kode sebaris','Blok kode','Daftar','Kutipan','Pratinjau','Sunting'],
  ru:['Жирный','Курсив','Код в строке','Блок кода','Список','Цитата','Предпросмотр','Редактировать'],
  tr:['Kalın','İtalik','Satır içi kod','Kod bloğu','Liste','Alıntı','Önizleme','Düzenle'],
  th:['ตัวหนา','ตัวเอียง','โค้ดในบรรทัด','บล็อกโค้ด','รายการ','อ้างอิง','ดูตัวอย่าง','แก้ไข'],
  fil:['Makapal','Pahilis','Inline code','Code block','Listahan','Sipi','Preview','I-edit'],
 };
 const inlinePattern = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;
 function inline(doc, target, text) {
  for (const piece of text.split(inlinePattern)) {
   if (!piece) continue;
   const tag=piece.startsWith('`')&&piece.endsWith('`')&&piece.length>2?'code':piece.startsWith('**')&&piece.endsWith('**')&&piece.length>4?'strong':piece.startsWith('*')&&piece.endsWith('*')&&piece.length>2?'em':null;
   if (!tag) { target.append(doc.createTextNode(piece)); continue; }
   const node=doc.createElement(tag), n=tag==='strong'?2:1;
   node.textContent=piece.slice(n,-n);target.append(node);
  }
 }
 function render(target, source) {
  const doc=target.ownerDocument;
  target.replaceChildren();
  const lines=String(source).replace(/\r\n?/g,'\n').split('\n');
  let list=null;
  for(let i=0;i<lines.length;i++){
   const line=lines[i];
   if (/^```[^\x60]*$/.test(line)) {
    list=null;
    const end=lines.findIndex((v,j)=>j>i&&/^```\s*$/.test(v));
    if(end!==-1){
     const pre=doc.createElement('pre'), code=doc.createElement('code');
     code.textContent=lines.slice(i+1,end).join('\n'); pre.append(code); target.append(pre);i=end;continue;
    }
   }
   if (/^[-*] /.test(line)) {
    if(!list){list=doc.createElement('ul');target.append(list);}
    const li=doc.createElement('li');inline(doc,li,line.slice(2));list.append(li);continue;
   }
   list=null;
   const block=doc.createElement(line.startsWith('> ')?'blockquote':'div');
   inline(doc,block,line.startsWith('> ')?line.slice(2):line);
   if (!line) block.append(doc.createElement('br'));
   target.append(block);
  }
 }
 function format(value,start,end,kind){
  const selected=value.slice(start,end);
  const wrappers=[['**','**'],['*','*'],['`','`']];
  let replacement, from=start, to=end, cursor;
  if(kind<3){
   const [a,b]=wrappers[kind];
   replacement=a+selected+b;cursor=[start+a.length,start+a.length+selected.length];
  }else if(kind===3){
   const a=(start&&value[start-1]!=='\n'?'\n':'')+'```\n', b='\n```'+(end<value.length&&value[end]!=='\n'?'\n':'');
   replacement=a+selected+b;cursor=[start+a.length,start+a.length+selected.length];
  }else{
   from=value.lastIndexOf('\n',start-1)+1;
   const newline=value.indexOf('\n',end);to=newline===-1?value.length:newline;
   replacement=value.slice(from,to).split('\n').map(v=>(kind===4?'- ':'> ')+v).join('\n');
   cursor=[from,from+replacement.length];
  }
  return {value:value.slice(0,from)+replacement+value.slice(to),from,to,replacement,cursor};
 }
 function enhance(textarea){
  if(textarea.dataset.mpnEditorReady)return;
  textarea.dataset.mpnEditorReady='1';
  const doc=textarea.ownerDocument, lang=(doc.documentElement.lang||'en').toLowerCase().split('-')[0], t=labels[lang]||labels.en;
  const toolbar=doc.createElement('div'); toolbar.className='mpn-editor-toolbar'; toolbar.setAttribute('role','group'); toolbar.setAttribute('aria-label','Markdown');
  const preview=doc.createElement('div'); preview.className='mpn-editor-render mpn-editor-preview';preview.hidden=true;
  const buttons=['B','I','`…`','</>','• ≡','❯'];
  let viewing=false;
  function toggle(next){
   viewing=next;textarea.hidden=next;preview.hidden=!next;
   button.textContent=t[next?7:6];button.setAttribute('aria-pressed',String(next));
   for(const b of toolbar.querySelectorAll('[data-format]'))b.disabled=next;
   if(next)render(preview,textarea.value);else textarea.focus();
  }
  function insert(kind){
   const change=format(textarea.value,textarea.selectionStart,textarea.selectionEnd,kind);
   if(change.value.length>textarea.maxLength && textarea.maxLength>=0)return;
   textarea.setRangeText(change.replacement,change.from,change.to,'end');
   textarea.focus();textarea.setSelectionRange(...change.cursor);
   textarea.dispatchEvent(new Event('input',{bubbles:true}));
  }
  buttons.forEach((symbol,i)=>{
   const b=doc.createElement('button');b.type='button';b.textContent=symbol;b.title=t[i];b.setAttribute('aria-label',t[i]);b.dataset.format=i;
   b.addEventListener('click',()=>insert(i)); toolbar.append(b);
  });
  const button=doc.createElement('button');button.type='button';button.className='mpn-editor-toggle';button.textContent=t[6];button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>toggle(!viewing));toolbar.append(button);
  textarea.before(toolbar);textarea.after(preview);
  textarea.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['b','i'].includes(e.key.toLowerCase())){e.preventDefault();insert(e.key.toLowerCase()==='b'?0:1);}});
  textarea.addEventListener('invalid',()=>{if(viewing)toggle(false);});
 }
 function setup(){
  document.querySelectorAll('textarea[data-mpn-editor]').forEach(enhance);
  document.querySelectorAll('[data-mpn-message]:not([data-mpn-rendered])').forEach(node=>{const text=node.textContent;node.dataset.mpnRendered='1';node.classList.add('mpn-editor-render');render(node,text);});
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={format,render};
 if(typeof document==='undefined')return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
 if(window.jQuery)window.jQuery(window).on('action:ajaxify.end',setup);
})();
