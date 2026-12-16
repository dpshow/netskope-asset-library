const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icon=(key,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[key]||''}</svg>`;
$$('[data-ico]').forEach(i=>i.outerHTML=icon(i.dataset.ico));
const cards=$('#cards'), modal=$('#preview'), drawer=$('#drawer'),filterPanel=$('#filters'), guide=$('#help');
const all=groups.flatMap(g=>g.variants), types=['All assets','Flyers','Social posts','Raffle signs','Flyer backs'];
const fields={size:['Size',sizes],color:['Color',colors],brand:['Branding',brands],qr:['QR code',qrOptions],status:['Status',['Approved','In review']],priority:['Priority',['High','Medium','Low']]};
const hue={'Navy':'#081a59','Light blue':'#b5edf7','Sunset':'linear-gradient(135deg,#81daf8,#f0fcff,#ffa456)'};
const swatch=k=>`<span class="dot" style="background:${hue[k]}"></span>`;
const storeKey='netskope.asset-demo.1';
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(id=>byID(id)))}catch{}
function toggle(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  try{localStorage.setItem(storeKey,JSON.stringify([...saved]))}catch{}
  render();
}
const cleanState=()=>({tab:'library',type:0,sort:'default',layout:'grid',q:'',filter:Object.fromEntries(Object.keys(fields).map(k=>[k,[]]))});
let state=cleanState(),results=[],current,back=0,zoom=false,editing=false,working={},loaded=false;
const search=$('#query');
function getURL(){
  const u=new URLSearchParams(location.hash.slice(1)),s=cleanState();
  for(const [key,allowed] of Object.entries({tab:['library','saved','review'],sort:['default','name','priority','variations'],layout:['grid','list']})){
    if(allowed.includes(u.get(key)))s[key]=u.get(key)
  }
  if(types.includes(u.get('type')))s.type=types.indexOf(u.get('type'));
  s.q=(u.get('q')||'').slice(0,120);
  for(const [k,[,items]] of Object.entries(fields))s.filter[k]=items.filter(x=>u.getAll(k).includes(x));
  state=s;
  search.value=s.q;$('#sort').value=s.sort;
  render();
  const v=all.find(x=>x.key===u.get('asset'));
  if(v){current=v;editing=false;zoom=false;back=0;working={};preview()}
  else if(modal.open){modal.close();current=null}
}
function saveURL(push=false){
  const u=new URLSearchParams();
  if(state.tab!=='library')u.set('tab',state.tab);
  if(state.type)u.set('type',types[state.type]);
  if(state.sort!=='default')u.set('sort',state.sort);
  if(state.layout!=='grid')u.set('layout',state.layout);
  if(state.q)u.set('q',state.q);
  for(const [k,arr] of Object.entries(state.filter))for(const val of arr)u.append(k,val);
  if(current)u.set('asset',current.key);
  const path=location.pathname+location.search+(u.size?'#'+u:'');
  if(push)history.pushState({dialog:true},'',path);
  else history.replaceState(current?history.state:null,'',path)
}
const norm=s=>s.toLowerCase().replace(/(\d)\s*[×x]\s*(\d)/g,'$1 $2').replace(/[^\w.]+/g,' ').trim();
function searchSet(){
  const words=norm(state.q).split(/\s+/).filter(Boolean);
  return all.filter(v=>{
    const g=byID(v.id);
    if(state.tab==='saved'&&!saved.has(g.id)||state.tab==='review'&&g.status!=='In review')return false;
    const descr=norm([g.name,g.type,g.headline,v.priority,v.status,v.size,v.color,v.brand,v.qr,v.brand==='With partner'?'co branded partner':'standard',g.id<=2?'prize sign':g.id<12?'front event print':g.id>16?'social digital linkedin':'print back',String(v.id).padStart(2,'0')].join(' '));
    return words.every(w=>descr.includes(w));
  })
}
const fits=(v,skip='')=>(skip==='type'||!state.type||byID(v.id).type===types[state.type])&&Object.keys(fields).every(k=>skip===k||!state.filter[k].length||state.filter[k].includes(v[k]));
filterPanel.querySelector('#facets').innerHTML=Object.entries(fields).map(([k,[label,options]])=>`<details ${k!=='priority'?'open':''}><summary>${label}${icon('ChevronDown',16)}</summary><div>${options.map((o,i)=>`<label><input type="checkbox" data-key="${k}" data-option="${i}">${k==='color'?swatch(o):''}<span>${o}</span><small></small></label>`).join('')}</div></details>`).join('');
function bookmark(g){return `<button class="save ${saved.has(g.id)?'marked':''}" data-save="${g.id}" aria-label="${saved.has(g.id)?'Remove from saved':'Save template'}: ${g.name}" aria-pressed="${saved.has(g.id)}">${icon('Bookmark',18)}</button>`}
function status(g){return `<span class="status ${g.status==='Approved'?'approved':''}">${icon(g.status==='Approved'?'CircleCheck':'Clock3',13)}${g.status}</span>`}
const qty=(n,a)=>n+' '+a+(n===1?'':'s');
function render(){
  const pool=searchSet(),matches=pool.filter(v=>fits(v)),selected=Object.values(state.filter).flat().length;
  const rows=groups.map(g=>({g,list:matches.filter(v=>v.id===g.id)})).filter(o=>o.list.length);
  if(state.sort==='name')rows.sort((a,b)=>a.g.name.localeCompare(b.g.name));
  if(state.sort==='variations')rows.sort((a,b)=>b.list.length-a.list.length);
  if(state.sort==='priority')rows.sort((a,b)=>fields.priority[1].indexOf(a.g.priority)-fields.priority[1].indexOf(b.g.priority));
  results=rows;
  $('#title').innerHTML={library:'Asset <em>library</em>',review:'In <em>review</em>',saved:'Saved <em>templates</em>'}[state.tab];
  $$('[data-tab]').forEach(b=>b.dataset.tab===state.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#savedCount').textContent=saved.size||'';
  $('#clean').hidden=!state.q;$('.find kbd').hidden=!!state.q;
  const tabs=$('#categories');
  if(!tabs.children.length)tabs.innerHTML=types.map((v,i)=>`<button data-type="${i}">${v}<small></small></button>`).join('');
  [...tabs.children].forEach((b,j)=>{b.setAttribute('aria-pressed',state.type===j);b.querySelector('small').textContent=pool.filter(v=>fits(v,'type')&&(!j||byID(v.id).type===types[j])).length});
  $$('[data-key]').forEach(ch=>{
    const k=ch.dataset.key,o=fields[k][1][ch.dataset.option];
    const count=pool.filter(v=>v[k]===o&&fits(v,k)).length;
    ch.checked=state.filter[k].includes(o);ch.disabled=!count&&!ch.checked;ch.parentElement.querySelector('small').textContent=count;
  });
  $('#nfilters').textContent=selected||'';
  $('#activeFilters').innerHTML=Object.entries(state.filter).map(([k,arr])=>arr.map(o=>`<button data-remove="${k}" data-index="${fields[k][1].indexOf(o)}" aria-label="Remove ${o} filter">${o} ${icon('X',13)}</button>`).join('')).join('');
  $('.filter-top [data-clear]').disabled=!(selected||state.type||state.q);
  $('#count').innerHTML=`<strong>${qty(rows.length,'template')}</strong><span>${qty(matches.length,'variation')}</span>`;
  $('#applyFilters').textContent='Show '+qty(matches.length,'variation');
  $$('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===state.layout));
  cards.className='cards '+state.layout;
  cards.innerHTML=rows.map(({g,list})=>`<article class="card">
    <button data-open="${list[0].key}" class="open" aria-label="Preview ${g.name}, ${qty(list.length,'variation')}">
    <span class="tile tone${g.id%4}"><canvas aria-hidden="true" data-id="${list[0].key}"></canvas><span class="peek">${icon('Eye',16)} Preview</span></span>
    <span class="caption"><span class="meta">${g.type==='Raffle signs'?'Raffle sign':g.type.slice(0,-1)}${status(g)}</span>
    <span class="name">${g.name}</span><span class="sub">${icon('Layers',14)}${qty(list.length,'variation')}${list.length===1?' · '+list[0].size:''}${icon('ChevronRight',16)}</span></span></button>${bookmark(g)}
    </article>`).join('');
  if(!rows.length){
    const empty=state.tab==='saved'&&!saved.size;
    cards.innerHTML=`<div class="empty">${icon(empty?'Bookmark':'Search',34)}<h2>${empty?'Save your go-to templates':'No matching templates'}</h2><p>${empty?'Use the bookmark on any template to find it here later.':'Try a different keyword or remove a filter.'}</p><button class="primary" ${empty?'data-tab="library"':'data-clear'}>${empty?'Browse library':'Reset filters'}</button></div>`;
  }
  if(loaded)paintCards();
}
const cache=new Map();
function paintCards(){
  $$('canvas[data-id]').forEach(c=>{
    const key=c.dataset.id;
    if(!cache.has(key)){
      const copy=document.createElement('canvas');draw(copy,all.find(a=>a.key===key),465);
      cache.set(key,copy);if(cache.size>45)cache.delete(cache.keys().next().value)
    }
    const source=cache.get(key);c.width=source.width;c.height=source.height;c.getContext('2d').drawImage(source,0,0);
  });
}
function commit(){render();saveURL()}
function clearFilters(){state.filter=cleanState().filter;state.type=0;search.value=state.q='';commit()}
function tab(view){
  state={...cleanState(),tab:view,layout:state.layout};search.value='';$('#sort').value='default';commit();window.scrollTo({top:0});$('#categories').scrollLeft=0;
}
filterPanel.addEventListener('change',e=>{
  const ch=e.target,k=ch.dataset.key;if(!k)return;
  const o=fields[k][1][ch.dataset.option];
  state.filter[k]=ch.checked?[...state.filter[k],o]:state.filter[k].filter(v=>v!==o);commit()
});
search.oninput=()=>{state.q=search.value;commit()};
$('#sort').onchange=e=>{state.sort=e.target.value;commit()};
$('#clean').onclick=()=>{search.value=state.q='';commit();search.focus()};
const narrow=matchMedia('(max-width: 900px)');
function moveFilters(){
  if(narrow.matches)drawer.append(filterPanel);
  else{drawer.close();$('#catalog').prepend(filterPanel)}
}
moveFilters();narrow.addEventListener('change',moveFilters);
$('#showFilters').onclick=()=>drawer.showModal();
$('#applyFilters').onclick=$('#hideFilters').onclick=()=>drawer.close();
$('#guide').onclick=()=>guide.showModal();
$('#example').onclick=()=>{
  guide.close();tab('library');state.type=1;
  Object.assign(state.filter,{size:['A4'],color:['Navy'],brand:['With partner'],qr:['With QR code']});
  commit();$('#catalog').scrollIntoView({block:'start'});
};
function showAsset(key,push=true){
  current=all.find(v=>v.key===key);back=0;zoom=false;editing=false;working={};saveURL(push);preview()
}
function exit(){
  if(history.state?.dialog){history.back();return}
  current=null;modal.close();saveURL()
}
function move(direction){
  const pos=results.findIndex(r=>r.g.id===current.id);
  if(pos<0||results.length<2)return;
  showAsset(results[(pos+direction+results.length)%results.length].list[0].key,false)
}
const visibleAsset=()=>back?byID(back).variants.find(v=>v.size===current.size):current;
function repaint(){
  const c=$('#full');
  if(!c||!loaded)return;
  draw(c,visibleAsset(),1150,back?{}:working);
  c.setAttribute('aria-label',[byID(visibleAsset().id).name,visibleAsset().size,visibleAsset().color,visibleAsset().brand,visibleAsset().qr].join(', '));
}
function pick(g,k,label){
  const opts=[...new Set(g.variants.map(v=>v[k]))];
  return `<fieldset><legend>${label}</legend><div class="option-row">${opts.map((o,j)=>`<button class="option" data-pick="${k}" data-value="${j}" aria-pressed="${current[k]===o}">${k==='color'?swatch(o):''}${o}</button>`).join('')}</div></fieldset>`
}
const qrTwins={1:2,2:1,3:4,4:3,5:6,6:5,10:11,11:10};
function preview(){
 const g=byID(current.id),v=visibleAsset(),active=byID(v.id),idx=results.findIndex(r=>r.g===g),flyer=g.type==='Flyers';
 const pos=g.variants.findIndex(q=>q===current);
 const canEdit=[3,4,5,6,7,8,9,10,11,17,18,19,20,21,22].includes(g.id);
 const previousOpen=modal.open,prior=document.activeElement,focusAttr=prior?.getAttribute('data-pick');
 const pages=flyer?`<div class="sides"><button data-side="0" aria-pressed="${!back}">Front</button><button data-side="${back||12}" aria-pressed="${!!back}">Back</button></div>`:'';
 const nav=idx>=0&&results.length>1?`<div class="flip"><button data-move="-1" aria-label="Previous template">${icon('ChevronLeft')}</button>${idx+1} of ${results.length}<button data-move="1" aria-label="Next template">${icon('ChevronRight')}</button></div>`:'';
 const backChoice=`<label class="back-select">Back design<select id="back">${[12,13,14,15,16].map(k=>`<option value="${k}" ${k===back?'selected':''}>${byID(k).name}</option>`).join('')}</select></label>`;
 const options=back?backChoice:pick(g,'size','Size')+pick(g,'color','Color')+pick(g,'brand','Branding')+(qrTwins[g.id]?`<label class="qr-switch"><input type="checkbox" id="qr" ${v.qr===qrOptions[0]?'checked':''}> Include QR code</label>`:'');
 const edit=`<div class="edit-area"><h3>Try a sample edit</h3><p>Preview changes locally. A live template would open in Canva with your team’s permissions.</p>${[['title','Headline',32],['date','Date and time',26],...(g.id===21?[]:[['place','Location',22]])].map(([k,label,n])=>`<label>${label}<input type="text" maxlength="${n}" data-edit="${k}"></label>`).join('')}<button data-reset-edits class="textbtn">Reset sample</button></div>`;
 const version=g.status==='Approved'?'03':'02';
 const historyText=active.id===4&&v.brand===brands[0]?'Partner logo moved up.':'Layout and copy updated.';
 const historyBlock=`<details class="history"><summary>${icon('History',17)} Review history ${icon('ChevronDown',15)}</summary>
  ${active.status==='Approved'?'<div><b>V.03</b> Approved by the brand team.</div>':''}
  <div><b>V.02</b> ${historyText}</div><div><b>V.01</b> Initial concept submitted.</div><small>Illustrative review activity</small></details>`;
 modal.classList.toggle('zoom',zoom);
 modal.innerHTML=`<div class="modal-shell">
   <div class="modal-head"><div class="modal-nav">${nav}<span>${g.type}</span></div>
    <div class="actions">${bookmark(g)}<button data-link aria-label="Copy preview link" title="Copy preview link">${icon('Link2')}</button><button data-exit aria-label="Close preview">${icon('X',21)}</button></div>
   </div>
   <div class="modal-main">
    <div class="stage">
      <div class="stagebar">${pages}<button aria-label="${zoom?'Fit preview':'Enlarge preview'}" data-zoom>${icon(zoom?'ZoomOut':'ZoomIn',19)}</button></div>
      <div class="art-space"><canvas id="full" role="img"></canvas></div>
      <div class="art-caption">${v.size} · ${v.color} · ${v.brand}${v.qr===qrOptions[0]?' · QR':''}</div>
    </div>
    <section class="settings">
     <div class="properties">
      <div class="version">${status(active)}<span>${back?'Flyer back':'Version '+version}</span></div>
      <h2 id="asset-title">${active.name}</h2>
      <p class="miniline">${back?'Matches the selected flyer size':`Variation ${pos+1} of ${g.variants.length} · ${g.priority} priority`}</p>
      ${editing?edit:options+historyBlock}
     </div>
     <div class="downloads">
       <div class="download-row">${g.type==='Social posts'?'':`<button class="primary" data-file="pdf">${icon('Download',17)}Download PDF</button>`}<button class="${g.type==='Social posts'?'primary':'outline'}" data-file="png">${g.type==='Social posts'?icon('Download',17)+'Download ':''}PNG</button></div>
       ${canEdit&&!back?`<button class="outline editbtn" data-editor>${icon(editing?'ArrowLeft':'PencilLine',16)}${editing?'Back to options':'Customize sample'}</button>`:''}
       <div class="fine">Sample files only · Canva is not connected</div>
     </div>
    </section>
   </div>
 </div>`;
 repaint();
 if(!previousOpen)modal.showModal();
 if(visibleAsset()&&$('#back'))$('#back').onchange=e=>{back=+e.target.value;preview();$('#back')?.focus()};
 if($('#qr'))$('#qr').onchange=()=>{
    current=byID(qrTwins[g.id]).variants.find(o=>o.size===current.size&&o.color===current.color&&o.brand===current.brand);saveURL();preview();$('#qr')?.focus()
 };
 if(editing)$$('[data-edit]').forEach(el=>{
   const k=el.dataset.edit;el.value=working[k]??({title:g.headline,date:eventDate,place:locationText}[k]);
   el.oninput=()=>{working[k]=el.value;repaint()}
 });
 if(previousOpen){
   let dest=focusAttr?modal.querySelector(`[data-pick="${focusAttr}"][aria-pressed=true]`):null;
   if(!dest)for(const key of ['data-move','data-zoom','data-side','data-editor','data-save','data-reset-edits'])if(prior?.hasAttribute(key))dest=modal.querySelector(`[${key}="${prior.getAttribute(key)}"]`);
   (dest||modal.querySelector('[data-exit]')).focus({preventScroll:true})
 }
}
function choose(key,idx){
 const group=byID(current.id);
 const val=[...new Set(group.variants.map(v=>v[key]))][idx];
 current=group.variants.find(v=>['size','color','brand'].every(k=>v[k]===(k===key?val:current[k])));
 saveURL();preview()
}
function pdfFrom(c,size){
 const [w,h]=sizeBook[size],bytes=atob(c.toDataURL('image/jpeg',.94).split(',')[1]);
 const stream=`q ${w} 0 0 ${h} 0 0 cm /Img Do Q`;
 let s='%PDF-1.4\n', offsets=[];
 const obj=val=>{offsets.push(s.length);s+=offsets.length+' 0 obj\n'+val+'\nendobj\n'};
 obj('<< /Type /Catalog /Pages 2 0 R >>');
 obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>`);
 obj(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n${bytes}\nendstream`);
 obj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
 const end=s.length;
 s+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${end}\n%%EOF`;
 return new Blob([Uint8Array.from(s,ch=>ch.charCodeAt(0))],{type:'application/pdf'})
}
async function download(type){
 const v=visibleAsset(),c=document.createElement('canvas');draw(c,v,v.id>=17?1080:1600,back?{}:working);
 const blob=type==='pdf'?pdfFrom(c,v.size):await new Promise(r=>c.toBlob(r));
 const a=document.createElement('a');a.download='Netskope-sample-'+byID(v.id).name.replaceAll(' ','-')+'-'+v.key+'.'+type;
 const u=URL.createObjectURL(blob);a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),15000)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.open)showAsset(d.open);
 if(d.tab)tab(d.tab);
 if(d.type){state.type=+d.type;commit()}
 if(d.layout){state.layout=d.layout;commit()}
 if('clear'in d)clearFilters();
 if(d.remove){state.filter[d.remove]=state.filter[d.remove].filter(v=>v!==fields[d.remove][1][d.index]);commit()}
 if(d.save){
  toggle(+d.save);
  if(modal.open)preview();
  else cards.querySelector(`[data-save="${d.save}"]`)?.focus({preventScroll:true})
 }
 if('close'in d)guide.close();
 if('exit'in d)exit();
 if(d.move)move(+d.move);
 if(d.pick)choose(d.pick,+d.value);
 if('side'in d){editing=false;back=+d.side;preview()}
 if('zoom'in d){zoom=!zoom;preview()}
 if('editor'in d){editing=!editing;preview();if(editing)$('[data-edit]')?.focus()}
 if('resetEdits'in d){working={};preview()}
 if(d.file)await download(d.file);
 if('link'in d){
    const url=location.href.split('#')[0]+'#asset='+visibleAsset().key;
    try{await navigator.clipboard.writeText(url);b.innerHTML=icon('Check');b.title='Link copied';setTimeout(()=>{b.innerHTML=icon('Link2');b.title='Copy preview link'},1800)}
    catch{window.prompt('Copy the sample preview link',url)}
 }
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(zoom){zoom=false;preview()}else exit()});
for(const dlg of [modal,drawer,guide])dlg.addEventListener('click',e=>{if(e.target===dlg){if(dlg===modal)exit();else dlg.close()}});
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='/'&&!document.querySelector('dialog[open]')){e.preventDefault();search.focus()}
 if(modal.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
window.addEventListener('popstate',getURL);
getURL();
ready.then(()=>{loaded=true;paintCards();if(modal.open)repaint()}).catch(()=>{cards.innerHTML='<p>Previews could not load. Please refresh the page.</p>'});
