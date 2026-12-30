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
 const q=s=>document.querySelector(s),page=document.body.dataset.screen
 const phone=matchMedia('(max-width:970px)'),desk=matchMedia('(min-width:971px)')
 const header=q('#hdr .top>.wrap'),updated=q('#hdr .upd')
 if(!header)return
 if(page==='index')return
 const heading=q('.section-nav')||q('main h1')
 if(!heading||!updated)return
 const origin=heading.parentElement
 const row=q('.primary-controls,.weather-controls')||q('#oh')?.closest('.row')
 if(row)row.classList.add('view-strip')
 const pair=q('.pair-row'),net=q('#net'),legend=q('.spread-head')
 const stamp=q('main .chart:not(.filterbox .chart) .panel')||q('.model-intro .lead')
 const position=()=>{
   if(pair&&net&&legend)(desk.matches?legend:pair).append(net)
   if(phone.matches&&stamp){
     header.querySelector('.menu-toggle').before(heading)
     stamp.after(updated)
   }else{
     header.querySelector('nav').after(updated)
     if(desk.matches&&row)row.prepend(heading)
     else origin.prepend(heading)
   }
   origin.classList.toggle('vacant',origin.matches('section')&&!origin.children.length)
 }
 phone.addEventListener('change',position);desk.addEventListener('change',position);position()
})()
