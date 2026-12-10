(function(){
const INDEX=[["Auditoria Fiscal",3],["Contabilidade Geral",20],["Contabilidade Pública",22],["Desenvolvimento de Sistemas",7],["Direito Administrativo",25],["Direito Constitucional",18],["Direito Tributário",20],["Economia + Finanças Públicas",19],["Engenharia de Software",10],["Estatística e Probabilidade",9],["Finanças Públicas (Orçamento + LRF)",19],["Forense Computacional",3],["Governança de TI",1],["Inteligência Artificial e Ciência de Dados",20],["LTE 1",12],["LTE 2",3],["Matemática Financeira",9],["Reforma (EC nº 132-2023 e LC nº 214-2025)",14],["Reforma (LC nº 227-2026)",9],["Segurança da Informação e Redes",12]];
let DATA=[],loaded=false;
const esc=s=>String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function natural(a,b){return String(a).localeCompare(String(b),'pt-BR',{numeric:true})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function subjectKey(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
window.sefazReadingData=()=>DATA.slice();
function lessonNo(s){let m=String(s||'').match(/\bAula\s*(?:n[º°.]?\s*)?(\d{1,3})\b/i);return m?Number(m[1]):null}
function matchSubject(a,b){return subjectKey(a)===subjectKey(b)}
function findReading(p){let same=DATA.filter(x=>matchSubject(x.subject,p.subject));if(!same.length)return null;let exact=same.find(x=>norm(x.lesson)===norm(p.lesson));if(exact)return exact;let n=lessonNo(p.lesson);if(n!==null){let numbered=same.filter(x=>lessonNo(x.lesson)===n);if(numbered.length===1)return numbered[0]}return null}
async function load(){if(loaded)return true;const msg=document.getElementById('readingStatus');try{let r=await fetch('reading-data.json',{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);let j=await r.json();if(!Array.isArray(j)||!j.length)throw new Error('vazio');DATA=j;try{const extraResponse=await fetch('reading-extra-20261013-corrigido.json',{cache:'no-store'});if(extraResponse.ok){const extra=await extraResponse.json();if(Array.isArray(extra)){for(const item of extra){if(!item||!item.subject||!item.lesson||!item.text)continue;const exists=DATA.some(x=>matchSubject(x.subject,item.subject)&&norm(x.lesson)===norm(item.lesson));if(!exists)DATA.push(item)}}}}catch(err){console.warn('Aulas adicionais indisponíveis',err)}loaded=true;if(msg)msg.textContent=DATA.length+' resumos carregados';renderSubjects();return true}catch(e){console.warn('Falha ao carregar os resumos da Leitura:',e);if(msg){msg.textContent='Não foi possível carregar os resumos agora. Verifique a conexão ou o conteúdo offline e tente novamente. ';let b=document.createElement('button');b.type='button';b.textContent='Tentar novamente';b.onclick=load;msg.appendChild(b)}return false}}
function subjects(){return [...new Set(DATA.map(x=>x.subject))].sort(natural)}
const CHECK_KEY='sefaz-reading-checked-v1',SECOND_KEY='sefaz-reading-second-v1',THIRD_KEY='sefaz-reading-third-v1';
function thirdMarks(){try{return JSON.parse(localStorage.getItem(THIRD_KEY)||'{}')||{}}catch(e){return {}}}
function setThirdMark(id,value){const marks=thirdMarks();const was=!!marks[id];if(value)marks[id]=true;else delete marks[id];if(was!==!!value)window.dispatchEvent(new CustomEvent('sefaz:mascot-energy',{detail:{source:'reading',positive:!!value}}));try{localStorage.setItem(THIRD_KEY,JSON.stringify(marks))}catch(e){console.warn('Falha ao salvar terceira marcação',e)}}
function secondMarks(){try{return JSON.parse(localStorage.getItem(SECOND_KEY)||'{}')||{}}catch(e){return {}}}
function setSecondMark(id,value){const marks=secondMarks();const was=!!marks[id];if(value)marks[id]=true;else delete marks[id];if(was!==!!value)window.dispatchEvent(new CustomEvent('sefaz:mascot-energy',{detail:{source:'reading',positive:!!value}}));localStorage.setItem(SECOND_KEY,JSON.stringify(marks))}
function checkedLessons(){try{const v=JSON.parse(localStorage.getItem(CHECK_KEY)||'{}');return v&&typeof v==='object'?v:{}}catch(e){return {}}}
window.addEventListener('sefaz:sync-reading',()=>{document.querySelectorAll('.readingLessonRow').forEach(row=>{const btn=row.querySelector('.readingLesson');const subject=row.closest('.readingSubject')?.querySelector('summary b')?.textContent;const box=row.querySelector('.readingLessonCheck');if(!btn||!subject||!box)return;const id=subjectKey(subject)+'|'+norm(btn.textContent);box.checked=!!checkedLessons()[id];row.classList.toggle('isChecked',box.checked);const second=row.querySelector('.readingLessonSecond');if(second)second.checked=!!secondMarks()[id];const third=row.querySelector('.readingLessonThird');if(third)third.checked=!!thirdMarks()[id]});if(document.getElementById('more')&&!document.getElementById('more').classList.contains('hidden'))renderReadingChecksPanel()});
function setLessonChecked(id,checked){const data=checkedLessons();const was=!!data[id];if(checked)data[id]=true;else delete data[id];if(was!==!!checked)window.dispatchEvent(new CustomEvent('sefaz:mascot-energy',{detail:{source:'reading',positive:!!checked}}));try{localStorage.setItem(CHECK_KEY,JSON.stringify(data))}catch(e){console.warn('Falha ao salvar marcação da aula',e)}}
function renderReadingChecksPanel(){
 const root=document.getElementById('readingChecksPanel');if(!root)return;
 if(!loaded){root.innerHTML='<p class="muted">Carregando aulas e marcações...</p>';return}
 const first=checkedLessons(),second=secondMarks(),third=thirdMarks(),all=DATA.length;
 const counts=[first,second,third].map(m=>DATA.reduce((n,x)=>n+(!!m[lessonId(x)]),0));
 const completed=DATA.reduce((n,x)=>n+(!!first[lessonId(x)]&&!!second[lessonId(x)]&&!!third[lessonId(x)]),0);
 let html='<div class="readingChecksSummary"><div><strong>'+completed+' / '+all+'</strong><small>3 caixas marcadas</small></div>'+
 counts.map((n,i)=>'<div><strong>'+n+' / '+all+'</strong><small>'+(i+1)+'ª caixa</small></div>').join('')+'</div>'+
 '<p class="readingChecksHint">■ Marcada &nbsp; □ Pendente — toque numa matéria para ver as aulas.</p>';
 for(const name of subjects()){
  const lessons=DATA.filter(x=>x.subject===name).sort((a,b)=>natural(a.lesson,b.lesson));
  const done=[first,second,third].map(m=>lessons.filter(x=>!!m[lessonId(x)]).length);
  html+='<details class="readingChecksSubject"><summary><span>'+esc(name)+'</span><span class="readingChecksTotals">'+done.map((n,i)=>'<b title="'+(i+1)+'ª caixa">'+n+'/'+lessons.length+'</b>').join('')+'</span></summary><div class="readingChecksLessons">'+lessons.map(x=>{const id=lessonId(x);return '<div class="readingChecksLesson"><span>'+esc(x.lesson)+'</span><span class="readingChecksBoxes">'+[first,second,third].map((m,i)=>'<span class="'+(m[id]?'isDone':'')+'" title="'+(i+1)+'ª caixa '+(m[id]?'marcada':'pendente')+'" aria-label="'+(i+1)+'ª caixa '+(m[id]?'marcada':'pendente')+'">'+(m[id]?'☑':'☐')+'</span>').join('')+'</span></div>'}).join('')+'</div></details>'
 }
 root.innerHTML=html;
}
async function refreshReadingChecksPanel(){const root=document.getElementById('readingChecksPanel');if(!root)return;if(!loaded){root.textContent='Carregando aulas e marcações...';if(!await load()){root.textContent='Não foi possível carregar as aulas. Abra Leitura e tente novamente.';return}}renderReadingChecksPanel()}
function isDiscursiveReadingSubject(name){const k=subjectKey(name);return k==='auditoriafiscal'||k==='inteligenciaartificialecienciadedados'||k==='financaspublicasorcamentolrf'||k.startsWith('reformaec')||k.startsWith('reformal c')||k.startsWith('reformalc')}
function renderSubjects(){window.sefazReadingLessons=DATA.map(x=>({subject:x.subject,id:lessonId(x)}));const box=document.getElementById('readingSubjects');if(!box)return;box.innerHTML='';subjects().forEach(s=>{let a=DATA.filter(x=>x.subject===s).sort((x,y)=>natural(x.lesson,y.lesson));let d=document.createElement('details');d.className='card readingSubject';d.innerHTML='<summary><b>'+esc(s)+'</b> '+(isDiscursiveReadingSubject(s)?'<span class="readingDiscursiveBadge" aria-label="Matéria de discursiva">● DISCURSIVA</span> ':'')+'<small>('+a.length+' aulas)</small></summary><div class="readingLessons"></div>';let l=d.querySelector('.readingLessons');a.forEach(x=>{const row=document.createElement('div');row.className='readingLessonRow';const b=document.createElement('button');b.className='readingLesson';b.textContent=x.lesson;b.onclick=()=>show(x);const check=document.createElement('input');check.type='checkbox';check.className='readingLessonCheck';check.checked=!!checkedLessons()[lessonId(x)];check.setAttribute('aria-label','Marcar '+x.lesson+' de '+s+' como estudada');check.title='Marcar aula como estudada';check.onchange=()=>{setLessonChecked(lessonId(x),check.checked);row.classList.toggle('isChecked',check.checked);renderReadingChecksPanel()};row.classList.toggle('isChecked',check.checked);const second=document.createElement('input');second.type='checkbox';second.className='readingLessonCheck readingLessonSecond';second.checked=!!secondMarks()[lessonId(x)];second.title='Segunda marcação';second.setAttribute('aria-label','Segunda marcação de '+x.lesson+' de '+s);second.onchange=()=>{setSecondMark(lessonId(x),second.checked);renderReadingChecksPanel()};const third=document.createElement('input');third.type='checkbox';third.className='readingLessonCheck readingLessonThird';third.checked=!!thirdMarks()[lessonId(x)];third.title='Terceira marcação';third.setAttribute('aria-label','Terceira marcação de '+x.lesson+' de '+s);third.onchange=()=>{setThirdMark(lessonId(x),third.checked);renderReadingChecksPanel()};row.append(b,check,second,third);l.appendChild(row)});box.appendChild(d)})}
function train(x){let qs=(window.st?.qs||[]).filter(q=>q.s===x.subject&&((window.sefazQuestionLesson&&window.sefazQuestionLesson(q)===x.lesson)||String(q.t||'').includes(x.lesson)));if(!qs.length)qs=(window.st?.qs||[]).filter(q=>q.s===x.subject);if(!qs.length)return alert('Não há questões vinculadas a este conteúdo.');window.tab('feed');window.render(qs)}
const POSITION_KEY='sefaz-reading-position-v1',LAST_KEY='sefaz-reading-last-v2';let currentLesson='',saveTimer=0;
function positions(){try{return JSON.parse(localStorage.getItem(POSITION_KEY)||'{}')||{}}catch(e){return {}}}
function lessonId(p){return subjectKey(p.subject)+'|'+norm(p.lesson)}
function rememberPosition(){if(!currentLesson||document.getElementById('reading')?.classList.contains('hidden'))return;const top=Math.max(0,window.scrollY||document.documentElement.scrollTop||0),all=Math.max(1,document.documentElement.scrollHeight-innerHeight),data=positions();data[currentLesson]={top,ratio:Math.min(1,top/all),at:Date.now()};try{localStorage.setItem(POSITION_KEY,JSON.stringify(data))}catch(e){}}
function resumePosition(x){const p=positions()[lessonId(x)];requestAnimationFrame(()=>requestAnimationFrame(()=>{if(currentLesson!==lessonId(x))return;const all=Math.max(0,document.documentElement.scrollHeight-innerHeight);window.scrollTo({top:p?Math.min(all,Math.max(0,p.top||0)):Math.max(0,document.getElementById('readingBody').getBoundingClientRect().top+window.scrollY-80),behavior:'instant'})}))}
window.addEventListener('scroll',()=>{if(!currentLesson)return;clearTimeout(saveTimer);saveTimer=setTimeout(rememberPosition,180)},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPosition()});
window.addEventListener('pagehide',rememberPosition);

function formatReadingText(value){
 const title=/^\s*(?:#{1,6}\s*|\*\*\s*)?(?:(?:\d{1,3}(?:\.\d{1,3}){0,6})\s*[.)\-–:]?\s*|(?:[IVXLCDM]{1,8})[.)]\s*|(?:CAP[IÍ]TULO|SE[CÇ][AÃ]O|T[OÓ]PICO)\s+\d+\s*)\S/i;
 return String(value||'').split(/(\r?\n)/).map(line=>{
  if(!title.test(line))return esc(line);
  return '<span class="readingNumberedTitle" style="font-weight:900!important;font-family:Calibri,Arial,sans-serif!important;display:inline">'+esc(line)+'</span>';
 }).join('');
}

const DRAFT_PREFIX='sefaz-reading-draft-v1:';
function clearAllDraftDrawings(){
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key||!key.startsWith(DRAFT_PREFIX))continue;
   try{const old=JSON.parse(localStorage.getItem(key)||'{}');localStorage.setItem(key,JSON.stringify({text:String(old?.text||''),strokes:[]}))}catch(e){localStorage.removeItem(key)}
  }
 }catch(e){console.warn('Não foi possível limpar desenhos antigos do rascunho',e)}
}
function readDraft(id){try{const v=JSON.parse(localStorage.getItem(DRAFT_PREFIX+id)||'null');return {text:v&&typeof v==='object'?String(v.text||''):''}}catch(e){return {text:''}}}
function writeDraft(id,data){try{localStorage.setItem(DRAFT_PREFIX+id,JSON.stringify({text:String(data.text||'')}));const status=document.getElementById('readingDraftStatus');if(status)status.textContent='Salvo neste aparelho'}catch(e){const status=document.getElementById('readingDraftStatus');if(status)status.textContent='Não foi possível salvar. Libere espaço no aparelho.'}}
function setDraftMobileView(mode){const root=document.getElementById('readingBody');if(!root)return;root.classList.toggle('showDraft',mode==='draft');root.classList.toggle('showMaterial',mode!=='draft');root.querySelectorAll('[data-draft-view]').forEach(b=>{const active=b.dataset.draftView===mode;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))})}
function setupDraft(id){
 const root=document.getElementById('readingBody'),input=root&&root.querySelector('#readingDraftText');
 if(!root||!input)return;
 const data=readDraft(id);let timer=null;input.value=data.text;
 input.addEventListener('input',()=>{data.text=input.value;const status=document.getElementById('readingDraftStatus');if(status)status.textContent='Salvando…';clearTimeout(timer);timer=setTimeout(()=>writeDraft(id,data),350)});
 root.querySelectorAll('[data-draft-view]').forEach(b=>b.addEventListener('click',()=>setDraftMobileView(b.dataset.draftView)));
 setDraftMobileView('material');
}
function clearDraftDrawings(){clearAllDraftDrawings()}


function show(x){
 const v=document.getElementById('readingBody');if(!v)return;
 if(currentLesson&&currentLesson!==lessonId(x))rememberPosition();
 currentLesson=lessonId(x);
 v.className='readingWorkspace';
 v.innerHTML='<div class="readingMobileSwitch"><button type="button" data-draft-view="material" class="on" aria-pressed="true">📖 Material</button><button type="button" data-draft-view="draft" aria-pressed="false">✏️ Rascunho</button></div><section class="readingMaterialPane"><div class="card"><small>'+esc(x.subject)+' • '+esc(x.lesson)+'</small><h2>'+esc(x.lesson)+'</h2><div class="readingSourceText">'+formatReadingText(x.text)+'</div></div></section><aside class="readingDraftPane"><div class="card readingDraftCard"><h3>✏️ Rascunho da aula</h3><p class="readingDraftHint">Anotações em texto — salvas automaticamente neste aparelho.</p><textarea id="readingDraftText" aria-label="Texto do rascunho da aula" placeholder="Escreva suas observações, exemplos, cálculos e dúvidas..."></textarea><div class="readingDraftDrawHead"><strong>Anotações</strong><span id="readingDraftStatus" role="status">Salvamento automático</span></div></div></aside>';
 localStorage.setItem('sefaz-reading-last-v2',JSON.stringify({subject:x.subject,lesson:x.lesson}));
 setupDraft(lessonId(x));resumePosition(x)
}

async function restore(){if(!await load())return;try{let p=JSON.parse(localStorage.getItem('sefaz-reading-last-v2')||'null');if(p){let x=findReading(p);if(x)show(x)}}catch(e){}}
function setReadingMode(on){if(!on)rememberPosition();document.body.classList.toggle('readingMode',!!on);document.getElementById('feedFilter')?.classList.toggle('hidden',!!on)}
function init(){if(document.getElementById('reading'))return true;clearDraftDrawings();const app=document.querySelector('.app'),nav=app&&app.querySelector('nav');if(!app||!nav)return false;const style=document.createElement('style');style.textContent='.readingChecksSummary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.readingChecksSummary>div{background:#102e50;border:1px solid #355d85;border-radius:10px;padding:9px}.readingChecksSummary strong{display:block;color:#ffdc54;font-size:18px}.readingChecksSummary small{display:block;color:#b9cbe0;font-size:11px}.readingChecksHint{font-size:12px;color:#c2d1e1}.readingChecksSubject{border:1px solid #315777;border-radius:10px;margin:8px 0;padding:9px}.readingChecksSubject summary{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:700}.readingChecksTotals{display:flex;gap:4px;flex-shrink:0}.readingChecksTotals b{background:#173e62;border-radius:6px;padding:4px;font-size:10px;color:#e9d3ff}.readingChecksLessons{margin-top:8px}.readingChecksLesson{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 2px;border-top:1px solid #274460;font-size:12px}.readingChecksBoxes{display:flex;gap:9px;flex-shrink:0}.readingChecksBoxes span{font-size:19px;color:#748ba3}.readingChecksBoxes span.isDone{color:#a56bff}.readingDiscursiveBadge{display:inline-block;background:#7227b9;color:#fff;border:1px solid #c99aff;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:800;letter-spacing:.03em;vertical-align:middle;white-space:nowrap}.readingLessonRow{display:flex;align-items:center;gap:6px;min-width:0}.readingLessonRow .readingLesson{flex:1;min-width:0}.readingLessonCheck{width:22px;height:22px;flex:0 0 22px;accent-color:#ffd52e;cursor:pointer}.readingLessonRow.isChecked .readingLesson{border-color:#ffd52e}.readingSubject summary{cursor:pointer;padding:4px 0;font-size:17px}.readingLessons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}.readingLesson{padding:10px 7px;border:1px solid #24517c;border-radius:10px;background:#07182e;color:#fff;font-size:16px}.readingSourceText{font-family:Calibri,Arial,sans-serif;white-space:pre-wrap;line-height:1.62;color:#e7eef7;font-size:18px}.readingSourceText::first-line{font-weight:400}.readingSourceText .readingNumberedTitle{font-weight:900!important;font-family:Calibri,Arial,sans-serif!important}body.readingMode #reading,body.readingMode #reading *{font-family:Calibri,Arial,sans-serif}body.readingMode #reading>p{font-size:16px;line-height:1.45}body.readingMode #feedFilter,body.readingMode .feedfilter,body.readingMode #cycleNavigator,body.readingMode #orderCycle,body.readingMode #orderRandom{display:none!important}body.readingMode #reading{padding-top:12px!important}@media(min-width:700px){.readingLessons{grid-template-columns:repeat(4,minmax(0,1fr))}.readingSourceText{font-size:19px}.readingSubject summary{font-size:18px}.readingLesson{font-size:17px}}';style.textContent += `
.readingWorkspace{display:grid;grid-template-columns:minmax(0,2fr) minmax(250px,1fr);gap:12px;align-items:start;max-width:100%;min-width:0}
.readingMaterialPane,.readingDraftPane{min-width:0}
@media(min-width:700px){.readingDraftPane{position:sticky;top:12px;align-self:start;max-height:calc(100vh - 24px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}}
.readingMaterialPane .card,.readingDraftCard{margin:0 0 12px;min-width:0}
.readingDraftCard h3{margin:0 0 6px;font-size:17px}
.readingDraftHint{margin:0 0 8px;color:#b9cbe0;font-size:12px;line-height:1.35}
#readingDraftText{display:block;width:100%;min-height:170px;resize:vertical;box-sizing:border-box;background:#07182e;color:#fff;border:1px solid #42698c;border-radius:10px;padding:10px;font:15px Calibri,Arial,sans-serif;line-height:1.45}
.readingDraftDrawHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:12px 0 7px;font-size:12px}
#readingDraftStatus{color:#9cc8e8;font-size:10px;text-align:right}
.readingMobileSwitch button{border:1px solid #42698c;background:#123252;color:#fff;border-radius:9px;padding:8px 9px;font-size:11px}
.readingMobileSwitch{display:none}
@media(max-width:699px){
 .readingWorkspace{display:block}
 .readingMobileSwitch{display:flex;gap:7px;margin:0 0 9px;position:sticky;top:8px;z-index:2}
 .readingMobileSwitch button{flex:1}
 .readingMobileSwitch button.on{background:#ffd52e;color:#07182e;border-color:#fff0a0;font-weight:900}
 #readingBody.showDraft .readingMaterialPane{display:none}
 #readingBody.showMaterial .readingDraftPane{display:none}
 #readingDraftText{min-height:210px}
}
`;
document.head.appendChild(style);const sec=document.createElement('section');sec.id='reading';sec.className='panel hidden';sec.innerHTML='<h2>📖 Leitura</h2><p>Resumos extraídos dos materiais enviados, organizados por matéria e aula.</p><div id="readingStatus" class="card">Carregando resumos...</div><div id="readingSubjects"></div><div id="readingBody"></div>';app.insertBefore(sec,nav);const more=document.getElementById('more');if(more&&!document.getElementById('readingChecksPanel')){const panel=document.createElement('div');panel.className='card';panel.innerHTML='<h3>📚 Painel das marcações da Leitura</h3><div id="readingChecksPanel" aria-live="polite">Abra o painel para consultar o progresso.</div>';more.insertBefore(panel,more.children[1]||null)}document.addEventListener('sefaz:navigate',e=>{setReadingMode(e.detail.page==='reading');if(e.detail.page==='more')refreshReadingChecksPanel()});return true}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.sefazOpenReading=()=>restore();
})();