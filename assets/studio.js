(()=>{
 const $=id=>document.getElementById(id)
 const page=document.body.dataset.screen
 if(page==='supply'){
   const wrap=$('oh').closest('.row')
   if($('country-picker'))wrap.append($('country-picker'))
 }
 if(page==='data'){
   const box=$('dl').closest('.card')
   const help=document.createElement('details')
   help.className='topic export'
   help.innerHTML='<summary>Джерела та завантаження даних</summary>'
   box.before(help);help.append(box)
   const sync=()=>{if($('dl').hidden){if(!help.contains(box))help.append(box);help.hidden=false}
    else{help.hidden=true;help.after(box)}}
   new MutationObserver(sync).observe($('dl'),{attributes:true,attributeFilter:['hidden']});sync()
 }
 if(page==='spreads'){
   let t=$('ct')
   const caption=()=>t.classList.toggle('sr-only',t.textContent==='Різниця цін')
   new MutationObserver(caption).observe(t,{childList:true});caption()
 }
 if(page==='market')$('rh').closest('.row').classList.add('weather-controls')
 if(page==='index'){
   let market=$('markets')
   const pin=()=>market.querySelectorAll('.pin').forEach(b=>{
    const picked=b.getAttribute('aria-pressed')==='true'
    b.title=(picked?'Відкріпити ':'Закріпити ')+b.nextElementSibling.querySelector('span').firstChild.textContent
    b.setAttribute('aria-label',b.title)
    b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true" width="16" height="16" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" fill="'+(picked?'currentColor':'none')+'"><path d="M5 3h10v14l-5-3.6L5 17z"/></svg>'
   })
   new MutationObserver(pin).observe(market,{childList:true});pin()
 }
})()
;(()=>{
 const q=x=>document.querySelector(x), media=matchMedia('(max-width:700px)')
 if(!q('main.home')||!q('#zone68'))return
 const country=q('.country'),updated=q('#hdr .upd'),zone=q('#zone68'),place=q('#price .place'),tools=q('#price .tools'),header=q('#hdr .top>.wrap')
 const wide=matchMedia('(min-width:971px)')
 function arrange(){
   q('#price').prepend(place)
   const info=q('main.home .source')
   if(wide.matches)q('#price').append(info)
   else q('main.home .layout').after(info)
   if(media.matches){
     header.querySelector('.menu-toggle').before(country);country.append(zone);place.append(tools);q('#issued').after(updated)
   }else{
     place.prepend(country);place.after(tools);q('#mobile-mode').before(zone);header.querySelector('nav').after(updated)
     if(wide.matches){
       q('#horizons').before(country)
       q('main.home aside').prepend(place)
     }
   }
   window.fitCompact?.()
 }
 wide.addEventListener('change',arrange)
 media.addEventListener('change',arrange);arrange()
})()
;(()=>{
 const q=s=>document.querySelector(s),mode=q('#mobile-mode'),place=q('main.home .place')
 if(!place||!mode||!q('#zone68'))return
 const icons=['M2 16l5-9 6 5 6-10','M2 8l5-5 6 9 6-4 M2 16l5-3 6 4 6-2','M2 16h5V6h6v5h6V3','M3 17v-6 M8 17V4 M13 17V9 M18 17V2']
 const fit=()=>{
  if(!matchMedia('(max-width:700px)').matches)return
  const sum=q('.forecast-mean'),act=q('#actual'),width=place.clientWidth
  mode.style.setProperty('--glyph','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 20"><path d="'+icons[+mode.value]+' M25 8l3 3 3-3" fill="none" stroke="'+getComputedStyle(mode).color+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/></svg>')+'")')
  place.classList.remove('tiny69')
  const space=()=>width-sum.offsetWidth-act.offsetWidth
  if(space()<54)place.classList.add('tiny69')
  const compact=space()<104
  mode.classList.toggle('icon69',compact)
  mode.title='Тип графіка · '+mode.selectedOptions[0]?.textContent
 }
 window.fitCompact=fit
 document.fonts.ready.then(fit);window.addEventListener('resize',fit)
 new MutationObserver(fit).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 fit()
})()

;(()=>{
const page=document.body.dataset.screen,main=document.querySelector('main')
const $=id=>document.getElementById(id),q=(s,r=document)=>r.querySelector(s),node=(tag,cn='',txt='')=>{const el=document.createElement(tag);el.className=cn;el.textContent=txt;return el}
if(!main||!['data','market','supply','spreads','battery'].includes(page))return
const sections=[...main.querySelectorAll(':scope>section')]
const top=node('div','fr-top'),title=q('h1',main)
main.classList.add('fr-site')
main.prepend(top);top.append(title)
function fold(text,...items){
 const d=node('details','topic fr-more')
 d.append(node('summary','',text),...items.filter(Boolean));return d
}
function tabs(parent,items,name,sub=false){
 const bar=node('div',sub?'fr-tabs secondary':'fr-tabs')
 bar.setAttribute('role','tablist');bar.setAttribute('aria-label',name)
 bar.style.setProperty('--count',items.length);parent.append(bar)
 const tabs=[]


 function set(i,focus=false){
   items.forEach(([label,pane],j)=>{
    const active=i===j
    pane.hidden=!active;tabs[j].tabIndex=active?0:-1;tabs[j].setAttribute('aria-selected',active)
   })
   if(focus)tabs[i].focus({preventScroll:true})
   main.dataset[sub?'subview':'view']=String(i)
   if(!sub)G.status(({market:i===3?'supply':'market',supply:i===1?'market':'supply',battery:'bess',spreads:i?'cross':'forecast'})[page])
 }
 items.forEach(([label,pane],i)=>{
  const id=(sub?'sub-':'view-')+i,b=node('button','',label)
  b.type='button';b.id=id+'-btn';b.setAttribute('role','tab');b.setAttribute('aria-controls',id)
  pane.id=id;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',b.id);pane.classList.add('fr-pane')
  bar.append(b);tabs.push(b);b.onclick=()=>set(i)
  b.onkeydown=e=>{let n=items.length,k={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];if(k!==undefined){e.preventDefault();set(k,true)}}
 })
 set(0)
}
function panel(cls=''){const div=node('div','fr-body '+cls);main.append(div);return div}
function move(parent,...items){parent.append(...items.filter(Boolean))}
if(page==='market'){
 const [intro,renew,gas,stats,stores,exchange]=sections
 const wind=panel(),demand=panel('demand'),fuel=panel(),trade=panel()
 const head=q('.weather-controls')||$('rh').closest('.row')
 head.classList.add('view-strip')
 move(wind,renew)
 move(fuel,gas,stores,fold('Запаси газу за країнами',$('gst')))
 move(trade,exchange)
 const gasHelp=q('#gh').parentElement.querySelector('p')
 if(gasHelp)fuel.append(fold('Як читати графік запасів',gasHelp))
 $('xh').closest('.row').classList.add('fr-flow')
 $('gh').closest('.row').classList.add('fr-gas')
 trade.append(fold('Обміни за напрямками',$('xnote')))
 const costs=$('fuel').parentElement
 const costTitle=q('h2',costs);costTitle.classList.add('fr-sr')
 const meth=q('details',costs);fuel.append(meth)
 $('xz').parentElement.classList.add('flow-tools')
 if(q('#xh').parentElement.querySelector('p'))q('#xh').parentElement.querySelector('p').textContent='Планові обміни · плюс означає експорт, мінус — імпорт'
 intro.hidden=stats.hidden=true
 tabs(top,[['Вітер і сонце',wind],['Попит',demand],['Газ',fuel],['Імпорт і експорт',trade]],'Стан ринку')
}
if(page==='supply'){
 const [intro,out,nuclear,river,store,level]=sections
 const repairs=panel(),atom=panel(),hydro=panel()
 intro.hidden=true
 $('oh').closest('.row').classList.add('view-strip')
 move(repairs,out);move(atom,nuclear)
 const nplan=$('nplan'),events=$('nev').closest('.scroll')
 nuclear.append($('ncards').closest('details'),fold('Зупинки блоків АЕС',nplan,events))
 const np=q('#npanel + p'); if(np)np.textContent='Контур — оцінка повної доби за вчорашнім виробітком.'
 const tip=q('p.note',nuclear)
 if(tip)tip.textContent='Добовий виробіток · ENTSO-E'
 const water=[river,store,level].map(el=>{const v=node('div','fr-water');v.append(el);return v})
 tabs(hydro,[['Витрата води',water[0]],['Водосховища',water[1]],['Рівень Дунаю',water[2]]],'Гідроенергетика',true)
 hydro.append(...water)
 tabs(top,[['Ремонти',repairs],['АЕС',atom],['Гідроенергетика',hydro]],'Генерація')
}
if(page==='spreads'){
 const [a,b]=sections
 q('.primary-controls').classList.add('view-strip')
 const row=node('div','fr-date'),mirror=node('input')
 mirror.type='date';mirror.setAttribute('aria-label','Дата аукціону за добою постачання')
 const sync=()=>{const input=q('#dates input');if(!input)return;for(const key of ['min','max','value'])mirror[key]=input[key]}
 new MutationObserver(sync).observe($('dates'),{childList:true});sync()
 mirror.onchange=()=>{const src=q('#dates input');if(src&&mirror.value){src.value=mirror.value;src.dispatchEvent(new Event('change'))}sync()}
 $('xh').textContent='Ціни перетинів';row.append($('xh'),mirror);b.prepend(row)
 const net=$('net'),pair=q('.pair-row'),legend=q('.spread-head'),desk=matchMedia('(min-width:971px)')
 const resize=()=>{(desk.matches?legend:pair).append(net)}
 resize();desk.addEventListener('change',resize)
 tabs(top,[['Спреди',a],['Перетин',b]],'Між ринками')
}
if(page==='battery'){
 const [plan,period,hist,info]=sections
 const results=panel(),settings=panel()
 const controls=q('.primary-controls')
 controls.classList.add('view-strip')
 top.after(controls)
 const notice=node('p','note');notice.id='noSettings'

 const ub=$('ub');move(settings,notice,ub)
 const desc=$('how').closest('details')||info
 move(settings,desc)
 const costs=q('.inp',ub)
 if(costs)q('.scroll',ub).before(costs)
 move(results,period,fold('Історичні результати за місяцями',hist))
 const pt=$('pt').closest('.scroll')
 period.append(fold('Результати за країнами',pt))
 const btn=$('hindsight')
 if(btn){btn.classList.add('fr-link');$('plan-name').parentElement.before(btn)}
 tabs(top,[['Розклад',plan],['Результати',results],['Налаштування',settings]],'Батареї')
}
if(page==='data'){
 const filter=q('.filterbox'),sel=$('ds'),field=node('div','fr-data')
 const label=sel.closest('label')
 label.firstChild.textContent=''
 sel.setAttribute('aria-label','Набір даних')
 top.append(label)
 const quick=node('div','fr-range')
 quick.id='rangeBar'
 for(const n of [7,30,90]){const b=node('button','',n+' днів');b.dataset.length=n;b.type='button';quick.append(b)}
 const custom=node('button','','Свій період');custom.type='button'
 custom.setAttribute('aria-expanded','false');custom.setAttribute('aria-controls','calendar')
 const datebox=node('div','fr-calendar');datebox.id='calendar';datebox.hidden=true
 const fields=$('from').closest('label').parentNode
 const unitStep=$('step');datebox.append(fields)
 custom.onclick=()=>{datebox.hidden=!datebox.hidden;custom.setAttribute('aria-expanded',!datebox.hidden)}
 quick.append(custom);top.append(quick)
 field.append($('view-period'),unitStep);filter.before(datebox,field)
 filter.hidden=true;main.append($('ser'));$('ser').hidden=true
 if(sel.options.length)document.dispatchEvent(new Event('rangesready'))
 const heading=$('ct');heading.classList.add('fr-sr')
}
if(page==='battery'){
   const controls=q('.primary-controls'),result=$('view-1')
   const extra=document.createElement('div');extra.id='rangeResult'
   result.prepend(extra)
   const rail=node('div','fr-totals'),wide=matchMedia('(min-width:971px)')
   const place=()=>{if(wide.matches)extra.append(rail);else $('dd').closest('.chart').after(rail)}
   wide.addEventListener('change',place)
   const sync=()=>{
    const row=q('#pt tr.on')
    if(!row){extra.replaceChildren();rail.remove();return}
    const readTotal=r=>r.cells[2]?.firstChild?.textContent.trim()||'—'
    const total=readTotal(row)
    const focused=rail.contains(document.activeElement)?document.activeElement.value:null
    extra.textContent=''
    const headline=node('div','fr-muted','Результат за період · 1 МВт')
    const amount=node('strong','',total.trim())
    rail.replaceChildren()
    rail.append(node('h3','','Ринки'))
    for(const tr of $('pt').querySelectorAll('tr[data-z]')){
     const btn=node('button');btn.type='button';btn.value=tr.dataset.z
     btn.setAttribute('aria-pressed',tr===row)
     btn.append(node('span','',tr.cells[0].textContent),node('b','',readTotal(tr)))
     btn.lastElementChild.insertAdjacentHTML('beforebegin',G.profile($('pt').profits?.[btn.value]||[]))
     btn.onclick=()=>$('zs').querySelector('[data-k="'+btn.value+'"]').click()
     rail.append(btn)
    }
    extra.append(headline,amount);place()
    if(focused)rail.querySelector('button[value="'+focused+'"]')?.focus({preventScroll:true})
   }
   new MutationObserver(sync).observe($('pt'),{childList:true});sync()
}
const phone=matchMedia('(max-width:740px)'),stamp=q('#hdr .upd')
function mobileHeader(){
 if(phone.matches){
   q('#hdr .menu-toggle').before(title)
   main.append(stamp)
 }else{
   top.prepend(title)
   q('#hdr nav').after(stamp)
 }
}
phone.addEventListener('change',mobileHeader)
mobileHeader()
})()
