(()=>{
 const by=id=>document.getElementById(id)
 const node=(tag,cls,txt)=>{const v=document.createElement(tag);v.className=cls;if(txt)v.textContent=txt;return v}
 const num=v=>Number.isFinite(v)?v.toLocaleString('uk-UA',{maximumFractionDigits:2}):'—'
 const wrapText=(el,title)=>{
  if(!el||el.closest('details'))return
  const d=node('details','topic'),btn=node('summary','',title)
  el.before(d);d.append(btn,el)
 }
 const page=document.querySelector('nav.menu a.on')?.dataset.page
 const units={
  'chart-plot2':'Збіг годин із 4','chart-two':'€/МВт·год, CET','chart-sch':'МВт·год','chart-gplot':'%, за тижнями',
  'chart-plot':'МВт, CET','chart-oplot':'МВт','chart-nplot':'ГВт·год','chart-wplot':'ГВт·год','chart-fplot':'м³/с',
  'chart-xplot':page==='market.html'?'МВт, CET':'€/МВт·год, CET',
  'plot-price':'€/МВт·год, CET'
 }
 function install(svg){
  const dock=node('div','chart-dock'),d=node('details','numbers'),btn=node('summary','', 'Таблиця'),holder=node('div','table-scroll')
  const unit=node('span','graph-unit')
  const parent=svg.id==='canvas'?document.querySelector('.inspection'):svg.parentElement.querySelector('.price-hour')||svg
  parent.after(dock)
  const axis=node('label','axis-limit','Шкала '),choice=node('select',''),msg=node('small','axis-info')
  choice.setAttribute('aria-label','Межі шкали ціни за МВт·год')
  choice.onchange=()=>svg.setLimit(Number(choice.value))
  axis.append(choice)
  axis.hidden=msg.hidden=true
  btn.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 16 14" width="14" height="12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1h14v12H1zM1 5h14M1 9h14M6 5v8"/></svg>')
  holder.id='table-'+svg.id
  btn.setAttribute('aria-controls',holder.id)
  d.append(btn);dock.append(unit,axis,d,msg)
  dock.after(holder);dock.holder=holder
  const release=node('button','release-hour','Зняти фіксацію ×')
  release.hidden=true;release.type='button';release.onclick=()=>svg.releasePoint()
  svg.releaseButton=release
  svg.setAttribute('aria-description','Стрілки змінюють вибір. Enter фіксує його, Escape знімає фіксацію.')
  dock.insertBefore(release,d)
  const delta=node('button','extra-delta','До середнього')
  delta.type='button';delta.title='Показати відхилення від середнього за видимий період';delta.setAttribute('aria-pressed','false')
  delta.onclick=()=>{svg.showDelta=!svg.showDelta;delta.setAttribute('aria-pressed',String(svg.showDelta));svg.refreshDelta()}
  if(['chart-oplot','chart-nplot','chart-plot'].includes(svg.id)&&!svg.config?.price)dock.insertBefore(delta,d)
  let axisKey=''
  let previous=''
  function update(){
   const o=svg.config
   if(!o||!svg.isConnected)return
   const currency=by('zs')?.querySelector('.on')?.textContent==='Україна'?'грн':'€'
   unit.textContent=svg.id==='canvas'?'':svg.id==='pr-price'?(currency+'/МВт·год, '+(currency==='грн'?'час Києва':'CET')):units[svg.id]||''

   const a=svg.priceAxis
   axis.hidden=!a
   if(a){
    const key=JSON.stringify(a)
    if(key!==axisKey){
     const limits=[...new Set([0,...a.choices,...(a.limit?[a.top]:[])])]
     choice.replaceChildren(...limits.map(v=>{
      if(!v)return new Option('Авто',0,false,!a.limit);const opt=new Option((a.min<0?'До ':'0 – ')+num(v)+' '+a.unit,v,false,!!a.limit&&v===a.top)
      opt.disabled=v<a.max;return opt
     }))
     axisKey=key
    }
    const notes=[]
    if(a.limit&&a.top>a.limit)notes.push('Межу піднято з '+num(a.limit)+' до '+num(a.top)+' '+a.unit+', щоб показати пік.')
    if(a.limit&&a.min<0)notes.push('Є від’ємні ціни до '+num(a.min)+' '+a.unit+'/МВт·год.')
    msg.textContent=notes.join(' ');msg.hidden=!notes.length
   }else{axisKey='';msg.hidden=true}
   if(!d.open)return
   const rows=[...o.series]
   if(o.band?.lo)rows.push({name:'Нижня межа',vals:o.band.lo},{name:'Верхня межа',vals:o.band.hi})
   if(o.price&&rows.length>=2)rows.push({name:o.diffName||'Прогноз − факт',vals:rows[0].vals.map((v,i)=>v==null||rows[1].vals[i]==null?null:v-rows[1].vals[i])})
   const labels=o.full||o.labels,signature=JSON.stringify([labels,rows.map(r=>[r.vals,r.name])])
   if(previous!==signature){
    previous=signature
    const table=node('table','t'),head=node('thead',''),body=node('tbody','')
    const first=node('tr','')
    first.append(node('th','',o.hours?'Час':'Період'))
    rows.forEach((r,k)=>first.append(node('th','',r.name||r.nm||('Ряд '+(k+1)))))
    head.append(first)
    labels.forEach((l,i)=>{
     const tr=node('tr',''),cell=node('th',''),choice=node('button','value-link',String(l||i+1))
     choice.type='button';choice.onclick=()=>{svg.config.onSel(i);if(!dock.classList.contains('side-table'))d.open=false;svg.focus({preventScroll:true});svg.scrollIntoView({block:'center'})}
     tr.onclick=e=>{if(!choice.contains(e.target)&&!getSelection().toString())choice.click()};cell.append(choice);tr.append(cell)
     rows.forEach(r=>tr.append(node('td','',o.digits&&Number.isFinite(r.vals[i])?G.fmt(r.vals[i],o.digits).replace('-','−'):num(r.vals[i]))))
     body.append(tr)
    })
    table.append(head,body);holder.replaceChildren(table)
   }
   holder.querySelector('.selected')?.classList.remove('selected')
   const cur=holder.querySelector('tbody')?.children[o.sel]
   cur?.classList.add('selected')
  }
  svg.dock=dock; if(svg.id==="canvas")svg.dispatchEvent(new Event("dockready"))
  d.ontoggle=()=>{update();if(d.open){let r=holder.querySelector('.selected');holder.scrollTop=r?Math.max(0,r.offsetTop-90):0}}
  new MutationObserver(update).observe(svg,{childList:true})
  update()
 }
 function scan(){
  document.querySelectorAll('svg.atlas-graph').forEach(svg=>{if(!svg.dock)install(svg)})
 }
 if(page==='data.html'){
   const legend=node('div','series-key')
   by('dataset').before(legend)
   function sync(){
    legend.replaceChildren()
    by('ser').querySelectorAll('button').forEach(b=>{
     const tag=node('button','series-tag'),marker=b.querySelector('i')?.cloneNode(true)
     if(marker)tag.append(marker)
     if(/^[A-Z]{2}$/.test(b.dataset.k)){
const full=node('span','full-name',b.textContent),code=node('span','iso-code',b.dataset.k);tag.append(full,code);tag.setAttribute('aria-label',b.textContent)
}else tag.append(b.textContent)
     const on=b.classList.contains('on');tag.setAttribute('aria-pressed',String(on));tag.title=(on?'Приховати ':'Показати ')+b.textContent;tag.onclick=()=>{const active=tag.matches(':focus-visible'),i=[...legend.children].indexOf(tag);b.click();if(active)queueMicrotask(()=>legend.children[i]?.focus({preventScroll:true}))}
     legend.append(tag)
    })
    if(!legend.children.length)legend.textContent='Виберіть хоча б один ряд у налаштуваннях вище.'
   }
   new MutationObserver(sync).observe(by('ser'),{childList:true});sync()
 }
 if(page==='battery.html'){
   wrapText(by('k'),'Результат роботи батареї')
 }
 if(page==='supply.html'){
   wrapText(by('otab')?.closest('.scroll'),'Перелік ремонтів по блоках')
   if(by('omore')&&by('otab')?.closest('details'))by('otab').closest('details').append(by('omore'))
 }
 if(page==='accuracy.html'){
   wrapText(by('mk')?.closest('.scroll'),'Порівняти точність між ринками')
 }
 if(page==='spreads.html'){
   const x=by('xplot'),tab=by('xtab').closest('.scroll')
   tab.before(x.closest('.chart'))
   const choose=node('select','route-select')
   choose.setAttribute('aria-label','Напрямок перетину')
   x.before(choose)
   function routes(){
    choose.replaceChildren()
    const rows=by('xtab').querySelectorAll('tr[data-k]')
    rows.forEach((r,j)=>{const opt=node('option','',r.querySelector('button').textContent);opt.value=j;opt.selected=r.querySelector('button').getAttribute('aria-pressed')==='true';choose.append(opt)})
    choose.hidden=!rows.length
    choose.onchange=()=>rows[+choose.value].click()
   }
   new MutationObserver(routes).observe(by('xtab'),{childList:true});routes()
   wrapText(tab,'Потужність і ціни за напрямками')
 }
 const listener=new MutationObserver(changes=>{
  if(changes.some(c=>(c.target.matches?.('svg.atlas-graph')&&!c.target.dock)||[...c.addedNodes].some(v=>v.nodeName==='svg'||v.querySelector?.('svg.atlas-graph'))))scan()
 })
 listener.observe(document.querySelector('main'),{childList:true,subtree:true})
 scan()
})()

;(()=>{
 const $=id=>document.getElementById(id)
 const main=document.querySelector('main')
 const page=document.querySelector('nav a.on')?.dataset.page
 const fold=(el,title,...extra)=>{
  if(!el)return
  const d=document.createElement('details'),s=document.createElement('summary')
  d.className='topic compact';s.textContent=title
  el.before(d);d.append(s,el,...extra.filter(Boolean))
  return d
 }
 const intro=main.querySelector('details.explain:not(.filterbox)')
 const first=main.querySelector('.chart:not(.filterbox .chart)')
 if(intro&&first){
  const content=intro.querySelector('p')
  intro.remove()
  const help=document.createElement('details')
  help.className='compact topic'
  const summary=document.createElement('summary')
  summary.textContent='Як читати графік'
  help.append(summary,content)
  first.after(help)
  if(['battery.html','accuracy.html','data.html'].includes(page)){
   summary.textContent='Про графік і джерела даних'
   help.append($('srcl'))
  }
  if(page==='market.html'){
   summary.textContent='Як оцінюємо генерацію'
   help.append(first.querySelector('p.note'))
   fold($('rcards'),'Вітер і сонце за добу')
  }
  if(page==='supply.html'){
   summary.textContent='Склад регіону, джерело й методика'
   help.append($('osrc'),$('opanel').nextElementSibling)
   fold($('ncards'),'Виробіток АЕС за країнами')
  }
  if(page==='data.html'){
   fold($('tab').closest('.scroll'),'Порівняти ряди за період')
  }
  if(page==='battery.html'){
   fold($('mk').closest('.scroll'),'Порівняти ринки за добу',$('mt').parentElement)
   const block=$('how').closest('section')
   block.querySelector('h2').remove()
   fold(block,'Як розраховано результат')
  }
 }
 if(page==='index.html'){
  const t=$('stats').previousElementSibling
  t.hidden=true;t.style.display="none"
  fold($('stats'),'Підсумки за добу',document.querySelector('.peaklist'))
 }
 const jumps={
  'market.html':[['rh','Вітер і сонце'],['load','Попит і газ'],['gh','Запаси газу'],['xh','Імпорт і експорт']],
  'supply.html':[['oh','Недоступна потужність'],['nplot','Атомна генерація'],['rh2','Витрата води'],['wh','Запаси енергії ГЕС'],['dh','Рівень Дунаю']],
  'accuracy.html':[['plot','За добу'],['sum','За період'],['plot2','Пікові години'],['ht','Карта похибок']],
  'battery.html':[['pr','Розклад'],['pn','За період'],['hist','Історія']],
  'spreads.html':[['two','Різниця цін'],['xh','Ціни перетинів']]
 }[page]
 if(jumps){
  const top=main.querySelector('h1'),row=document.createElement('div'),sel=document.createElement('select')
  row.className='section-nav';top.before(row);row.append(top,sel)
  sel.setAttribute('aria-label','Перейти до розділу на сторінці')
  sel.add(new Option('Перейти до',''))
  for(const [id,label] of jumps)if($(id))sel.add(new Option(label,id))
  sel.onchange=()=>{if(sel.value){let target=$(sel.value).closest('section');target.scrollIntoView({block:'start'});sel.selectedIndex=0}}
 }
})()

;(()=>{
 const list=document.querySelector('#oz')
 if(!list)return
 const picker=document.createElement('select')
 picker.id='country-picker'
 picker.setAttribute('aria-label','Країна або регіон для перегляду ремонтів')
 list.before(picker)
 function sync(){
  const btns=[...list.querySelectorAll('button')]
  picker.replaceChildren(...btns.map(b=>new Option(b.textContent,b.dataset.k,false,b.classList.contains('on'))))
  picker.onchange=()=>btns[picker.selectedIndex].click()
 }
 new MutationObserver(sync).observe(list,{childList:true})
 sync()
})()

;(()=>{const stats=document.querySelector('#stats')?.closest('details')
if(stats&&matchMedia('(min-width:1150px) and (min-height:870px)').matches)stats.open=true})()

;(()=>{
 const canvas=document.querySelector('#canvas')
 if(!canvas)return
 const wide=matchMedia('(min-width:2200px)')
 function position(){
  const dock=canvas.dock
  if(!dock)return
  const table=dock.querySelector('details')
  dock.classList.toggle('side-table',wide.matches)
  if(wide.matches){
   document.querySelector('.layout').append(dock)
   table.append(dock.holder)
  }else{
   document.querySelector('.inspection').after(dock,dock.holder)
  }
  table.open=wide.matches
 }
 canvas.addEventListener('dockready',position);window.addEventListener('load',position)
 wide.addEventListener('change',position)
})()

;(()=>{
 const releaseAll=()=>document.querySelectorAll('svg.held').forEach(s=>s.releasePoint())
 document.addEventListener('change',releaseAll,true)
 document.addEventListener('click',e=>{if(e.target.closest('button:not(.release-hour),nav a'))releaseAll()},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')releaseAll()})
})()

;(()=>{
 const article=document.querySelector('article.prose')
 if(!article)return
 const intro=document.createElement('div'),nav=document.createElement('nav'),topics=document.createElement('div')
 intro.className='model-intro';topics.className='model-topics'
 nav.setAttribute('aria-label','Зміст сторінки')
 intro.append(article.querySelector('h1'),article.querySelector('.lead'),nav)
 article.querySelectorAll('details.topic').forEach(d=>{
   const summary=d.querySelector('summary'),btn=document.createElement('button')
   btn.type='button';btn.textContent=summary.textContent
   btn.onclick=()=>{d.open=true;summary.focus({preventScroll:true});d.scrollIntoView({block:'start'})}
   nav.append(btn);topics.append(d)
 })
 topics.prepend(article.querySelector('.guide'));article.append(intro,topics)
})()
