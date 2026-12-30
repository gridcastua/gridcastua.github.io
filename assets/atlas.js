G.shell('index.html')
G.load('forecast').then(D=>{
 const $=id=>document.getElementById(id),plot=$('canvas'),range=$('hour'),names=['UA','PL','HU','RO','RS']
 const history=D.horizons||{}, one=Object.keys(D.days).filter(d=>D.days[d].HU?.fc).sort()
 let lead='1',days=one,other=null,available=[],fav=[]
 try{fav=JSON.parse(localStorage.getItem('gc-stars')||'[]').filter(k=>names.includes(k))}catch{}
 const order=()=>[...new Set([...fav,...available])].filter(k=>available.includes(k))
 const dates=()=>lead==='1'?one:Object.keys(history).filter(d=>lead==='2'||one.includes(d)).sort()
 const fx=D.nbu||{}, rateDays=Object.keys(fx).filter(d=>fx[d]>0).sort().reverse()
 const fxDate=d=>rateDays.find(k=>k<=d)
 const rate=(d=day)=>fx[fxDate(d)]
 const label=()=>lead==='2'?'D+2':'D+1'
 const fmt=x=>G.fmt(x,1),hr=i=>i<0?'—':G.tick(i,a?.length),valid=a=>a.filter(Number.isFinite),mean=a=>valid(a).length?G.sum(valid(a))/valid(a).length:null
 let day=days.at(-1),z=G.memo.get('home',names,'UA'),cur=G.memo.get('cur',['loc','eur'],'loc'),h=null,mode=+G.memo.get('mode',['0','1','2','3'],'3'),show=false,a,b,unit,comp
 const nbp=D.nbp||{},plDays=Object.keys(nbp).filter(k=>nbp[k]>0).sort().reverse()
 const plDate=d=>plDays.find(k=>k<=d),plRate=d=>nbp[plDate(d)]
 let plCur=G.memo.get('plCur',['loc','eur'],'loc')
 const unitOf=k=>k==='PL'&&plCur==='loc'&&plRate(day)?'zł':k==='UA'&&(cur==='loc'||!rate())?'грн':'€'
 function polish(v,d){
  const r=plRate(d)
  return unitOf('PL')==='zł'?v.map(x=>x==null||!r?null:x*r):v
 }
 function series(k,d,t){
  if(t==='two'){
   const v=history[d]?.[k]||[]
   return k==='PL'?polish(v,d):k==='UA'&&unitOf(k)==='€'?v.map(x=>x==null||!rate(d)?null:x/rate(d)):v
  }
  const e=D.days[d]?.[k],v=e?.[t]
  if(!v)return Array(24).fill(null)
  if(k!=='UA')return k==='PL'?polish(v,d):v
  const prev=D.days[G.addDays(d,-1)]?.UA
  const u=[t==='fc'?e.k1:prev?.fa?.at(-1),...v.slice(0,-1)]
  const fxValue=rate(d)
  return unitOf(k)==='грн'?u:u.map(x=>x==null||!fxValue?null:x/fxValue)
 }
 function mini(v,selected){
  let m=Math.min(...valid(v)),M=Math.max(...valid(v)),pts=''
  v.forEach((x,i)=>{if(x!=null)pts+=(i&&v[i-1]!=null?'L':'M')+(115*i/(v.length-1))+' '+(47-42*(x-m)/(M-m||1))+' '})
  return '<svg viewBox="0 0 115 52" preserveAspectRatio="none" aria-hidden="true"><path d="'+pts+'" stroke="'+(selected?'var(--acc)':'var(--mut)')+'" fill="none" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
 }
 function render(){
  days=dates()
  if(!days.includes(day))day=days.at(-1)
  available=names.filter(k=>(lead==='2'||D.days[day]?.[k]?.fc?.some(Number.isFinite))&&(lead==='1'||history[day]?.[k]?.length))
  if(!available.includes(z))z=available[0]
  const current=k=>series(k,day,lead==='2'?'two':'fc')
  a=current(z);unit=unitOf(z);b=series(z,day,'fa')
  other=lead==='both'?series(z,day,'two'):null
  const delta=other?a.map((v,i)=>v==null||other[i]==null?null:v-other[i]):null
  G.seg($('horizons'),[['1','D+1'],['2','D+2'],['both','Порівняти']],lead,k=>{
   const latest=day===days.at(-1)
   lead=k
   if(latest||!dates().includes(day))day=dates().at(-1)
   render()
  })
  $('horizons').hidden=!Object.keys(history).length
  $('horizons').lastElementChild.disabled=!one.some(d=>history[d])
  $('price').dataset.lead=lead
  $('forecastLabel').innerHTML='<i></i><span class="prefix68">Прогноз </span>'+label()
  $('second').hidden=!other
  document.querySelector('.forecast-mean .caption').textContent=other?'Зміна D+1 − D+2':'Середня за '+label()
  const issue=n=>G.dShort(G.addDays(day,-n))
  $('issued').textContent='Поставка '+G.dShort(day)+', '+(other?'D+1 від '+issue(1)+', D+2 від '+issue(2):label()+' від '+issue(+lead))+(lead!=='1'&&day<'2026-12-28'?' (D+2 до оновлення моделі)':'')+(z==='PL'?(!plRate(day)?'. Курс NBP недоступний, ціни в євро.':unit==='zł'?'. '+(plDate(day)===day?'Курс NBP':'Останній відомий курс NBP')+' за '+G.dShort(plDate(day))+': '+G.fmt(plRate(day),4)+' zł/€':''):z!=='UA'?'':!rate()?'. Курс недоступний.':unitOf('UA')==='€'&&fxDate(day)?'. '+(fxDate(day)===day?'Курс НБУ':'Останній відомий курс НБУ')+' за '+G.dShort(fxDate(day))+': '+G.fmt(rate(),4)+' грн/€':'')
  const before=comp
  comp=!valid(b).length
  if(comp!==before)show=!comp
  let compareDay=G.addDays(day,-1)
  if(comp&&!other){
   if(!D.days[compareDay]?.[z]?.fa)compareDay=G.addDays(day,-2)
   b=G.sameHour(series(z,compareDay,'fa'),a.length)
  }
  if(!valid(b).length)show=false
  $('markets').previousElementSibling.querySelector('small').textContent=other?'Зміна D+1 − D+2':label()+' за МВт·год'
  if(mode===1&&!show&&!other)mode=3
  const ip=G.imax(a),im=G.imin(a),tz=z==='UA'?'Час за Києвом':'Час CET'
  range.max=a.length-1
  if(h===null||h>=a.length)h=Math.max(0,ip)
  G.dateCtl($('dates'),days,day,d=>{day=d;h=null;render()})
  $('region').innerHTML=order().map(k=>'<option value="'+k+'">'+G.NAME[k]+'</option>').join('')
  $('region').value=z
  function select(k){z=k;G.memo.set('home',k);render()}
  $('region').onchange=e=>select(e.target.value)
  $('markets').innerHTML=order().map(k=>{
   const first=current(k),second=other&&series(k,day,'two')
   const v=other?first.map((x,i)=>x==null||second[i]==null?null:x-second[i]):first,i=G.imax(v),sel=z===k
   return '<div class="market-item"><button class="pin" data-star="'+k+'" aria-label="Закріпити ринок, '+G.NAME[k]+'" aria-pressed="'+fav.includes(k)+'">'+(fav.includes(k)?'★':'☆')+'</button><button data-z="'+k+'" aria-pressed="'+sel+'"><span>'+G.NAME[k]+'<small>'+(other?'Зміна за добу':'Пік, година '+G.hourNumber(i,v.length))+'</small></span>'+mini(v,sel)+'<b>'+(other?G.sgn(mean(v),1):fmt(mean(v)))+' <small>'+unitOf(k)+'</small></b></button></div>'
  }).join('')
  $('markets').querySelectorAll('[data-star]').forEach(btn=>btn.onclick=()=>{
    const k=btn.dataset.star
    fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k]
    try{localStorage.setItem('gc-stars',JSON.stringify(fav))}catch{}
    render()
  })
  $('markets').querySelectorAll('[data-z]').forEach(btn=>btn.onclick=()=>{
   const keyboard=btn.matches(':focus-visible')
   select(btn.dataset.z)
   if(keyboard)$('markets').querySelector('[data-z="'+z+'"]').focus({preventScroll:true})
  })
  const poland=z==='PL'
  $('cur').hidden=poland?!plRate(day):z!=='UA'||!rate()
  G.seg($('cur'),[['loc',poland?'zł':'грн'],['eur','€']],poland?plCur:cur,k=>{
   if(poland)plCur=k;else cur=k
   G.memo.set(poland?'plCur':'cur',k);render()
  })
  G.seg($('modes'),G.priceModes,String(mode),k=>{mode=+k;G.memo.set('mode',k);if(mode===1&&!other)show=true;render()})

  $('mobile-mode').options[2].disabled=$('modes').querySelector('[data-k="1"]').disabled=!other&&!valid(b).length
  $('mobile-mode').value=mode
  $('mobile-mode').onchange=e=>$('modes').querySelector('[data-k="'+e.target.value+'"]').click()
  $('ct').textContent=unit+'/МВт·год'
  $('zone').textContent=tz
  if($('zone68')){
  $('zone68').textContent=z==='UA'?'Час Києва':'CET'
  const unitPick=$('currency68');unitPick.hidden=$('cur').hidden
  unitPick.replaceChildren(...[...$('cur').children].map(b=>new Option(b.textContent+'/МВт·год',b.dataset.k,false,b.classList.contains('on'))))
  unitPick.onchange=()=>$('cur').children[unitPick.selectedIndex].click()
  document.querySelector('.short68').textContent=other?'Δ D+1−D+2' :'Середня'
  }
  const prior=G.dShort(compareDay),factLabel=comp?'Ціна '+prior:'Факт'
  $('actual').innerHTML='<i></i>'+factLabel
  $('actual').setAttribute('aria-pressed',show)
  $('actual').hidden=!valid(b).length||!!other&&(comp||mode===1)
  $('actual').onclick=()=>{show=!show;render()}
  const err=valid(a.map((x,i)=>x!=null&&b[i]!=null?Math.abs(x-b[i]):null))
  const top=a.map((x,i)=>[x,i]).filter(([x])=>x!=null).sort((a,b)=>b[0]-a[0]).slice(0,3).map(p=>G.hourNumber(p[1],a.length)).join(', ')
  const ib=G.imax(b)
  $('average').textContent=other?G.sgn(mean(delta),1):fmt(mean(a))
  $('stats').innerHTML=[['Мінімум, '+hr(im),fmt(a[im])],['Максимум, '+hr(ip),fmt(a[ip])],...(show?[[(comp?'Пік '+prior+', ':'Пік факту, ')+hr(ib),fmt(b[ib])]]:[]),['Розмах прогнозу',fmt(ip<0?null:a[ip]-a[im])]].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+' '+unit+'</b></div>').join('')
  $('mae').textContent=comp?'немає факту':fmt(mean(err))+' '+unit+(err.length<a.length?' за '+err.length+' год':''); $('srcl').textContent=G.src([z])+' '+(comp?(show?'Порівняння з цінами за '+prior+'.':'Фактичних цін за цю добу ще немає.'):'Сума абсолютних похибок за годинами '+fmt(err.length?G.sum(err):null)+' '+unit+'/МВт·год. Абсолютна похибка від 50 € за МВт·год у '+err.filter(x=>x>=(unit==='€'?50:50*(unit==='zł'?plRate(day):rate()))).length+' з '+err.length+' годин.')+(show&&ip>=0&&b[ib]?' Різниця між піками '+G.pct((a[ip]/b[ib]-1)*100)+'.':'')
  $('peaks').textContent=top
  if(other){
   const secondErr=valid(other.map((v,i)=>b[i]==null||v==null?null:Math.abs(v-b[i])))
   $('stats').innerHTML=[['Середня D+1',mean(a)],['Середня D+2',mean(other)],['Середня за фактом',mean(b)]].map(([l,v])=>'<div><small>'+l+'</small><b>'+fmt(v)+' '+unit+'</b></div>').join('')
   $('mae').textContent=comp?'Немає факту':'D+1: '+fmt(mean(err))+' / D+2: '+fmt(mean(secondErr))+' '+unit
   $('srcl').textContent=G.src([z])+' Зміна прогнозу дорівнює D+1 мінус D+2 за ту саму годину поставки.'
  }
  $('peaks').parentElement.hidden=!!other
  $('dateName').textContent=G.dWd(day)
  $('axisZone').textContent=tz
  const extremes=$('extremes')
  extremes.replaceChildren()
  if(!other){
   for(const [title,index] of [['Мінімум',im],['Максимум',ip]]){
    if(!Number.isFinite(a[index]))continue
    const btn=document.createElement('button')
    btn.type='button'
    btn.innerHTML='<span>'+title+'</span><b>'+fmt(a[index])+'</b><small>'+hr(index)+'</small>'
    btn.setAttribute('aria-label',title+' '+fmt(a[index])+' '+unit+' за МВт·год, перейти до '+hr(index).toLowerCase().replace('година','години'))
    btn.onclick=()=>pick(index)
    extremes.append(btn)
   }
  }
  $('timeTicks').innerHTML=a.map((x,i)=>'<i class="'+(i%3===0?'full':'')+'"></i>').join('')
  window.fitCompact?.()
  saveView({lead,market:z,day,mode,unit:z==='PL'?plCur:cur})
  pick(h)
 }
 function pick(i){
  h=i;range.value=h
  let delta=a[h]!=null&&b[h]!=null?G.sgn(a[h]-b[h],1):'—'
  $('panel').innerHTML='<b>'+hr(i)+'</b><span>Прогноз <b>'+fmt(a[i])+'</b></span>'+(show?'<span>'+$('actual').textContent+' <b>'+fmt(b[i])+'</b></span><span>'+(comp?'Зміна':'Похибка')+' <b>'+delta+'</b></span>':'')
  if(other)$('panel').innerHTML='<b>'+hr(i)+'</b><span>D+1 <b>'+fmt(a[i])+'</b></span><span>D+2 <b>'+fmt(other[i])+'</b></span>'+(show&&mode!==1?'<span>Факт <b>'+fmt(b[i])+'</b></span>':'')+'<span>Δ <b>'+(a[i]==null||other[i]==null?'—':G.sgn(a[i]-other[i],1))+'</b></span>'
  if($('zone68'))$('panel').firstElementChild.dataset.time=$('zone68').textContent
  $('timeTicks').style.setProperty('--hour',100*(i+.5)/a.length+'%')
  range.setAttribute('aria-valuetext',hr(i))
  $('before').disabled=i===0;$('after').disabled=i===a.length-1
  draw()
 }
 function draw(){
  plot.dataset.lead=label();plot.dataset.actual=$('actual').textContent;plot.dataset.diff=other?'Зміна D+1 − D+2':comp?'Зміна до '+$('actual').textContent.slice(5):'Похибка: прогноз − факт';G.priceChart(plot,a,b,show,h,mode,a.map((_,i)=>hr(i)),pick,other)
 }
 $('before').onclick=()=>pick(Math.max(0,h-1));$('after').onclick=()=>pick(Math.min(a.length-1,h+1))
 range.oninput=()=>pick(+range.value)
 const query=new URLSearchParams(location.search)
 if(['1','both','2'].includes(query.get('lead'))){lead=query.get('lead');if(!dates().length)lead='1'}
 day=dates().includes(query.get('day'))?query.get('day'):dates().at(-1)
 if(names.includes(query.get('market')))z=query.get('market')
 if(['0','1','2','3'].includes(query.get('mode')))mode=+query.get('mode')
 if(['loc','eur'].includes(query.get('unit'))){if(z==='PL')plCur=query.get('unit');else if(z==='UA')cur=query.get('unit')}
 render();new ResizeObserver(draw).observe(plot)
}).catch(e=>G.err(document.getElementById('markets'),e))
