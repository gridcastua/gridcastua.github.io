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
