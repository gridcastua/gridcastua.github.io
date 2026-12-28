G.shell('index.html')
G.load('forecast').then(D=>{
 const $=id=>document.getElementById(id),plot=$('canvas'),range=$('hour'),names=['UA','HU','RO','RS']
 const days=Object.keys(D.days).filter(d=>D.days[d].HU?.fc).sort()
 const fmt=x=>G.fmt(x,1),hr=i=>i<0?'—':G.tick(i,a?.length),valid=a=>a.filter(Number.isFinite),mean=a=>valid(a).length?G.sum(valid(a))/valid(a).length:null
 let day=days.at(-1),z=G.memo.get('home',names,'UA'),cur=G.memo.get('cur',['loc','eur'],'loc'),h=null,mode=+G.memo.get('mode',['0','1','2','3'],'3'),show=false,a,b,unit,comp
 const unitOf=k=>k==='UA'&&cur==='loc'?'грн':'€'
 function series(k,d,t){
  const e=D.days[d]?.[k],v=e?.[t]
  if(!v)return Array(24).fill(null)
  if(k!=='UA')return v
  const prev=D.days[G.addDays(d,-1)]?.UA
  const u=[t==='fc'?e.k1:prev?.fa?.at(-1),...v.slice(0,-1)]
  const rate=D.days[d].kurs
  return cur==='loc'?u:u.map(x=>x==null||!rate?null:x/rate)
 }
 function mini(v,selected){
  let m=Math.min(...valid(v)),M=Math.max(...valid(v)),pts=''
  v.forEach((x,i)=>{if(x!=null)pts+=(i&&v[i-1]!=null?'L':'M')+(115*i/(v.length-1))+' '+(47-42*(x-m)/(M-m||1))+' '})
  return '<svg viewBox="0 0 115 52" preserveAspectRatio="none" aria-hidden="true"><path d="'+pts+'" stroke="'+(selected?'var(--acc)':'var(--mut)')+'" fill="none" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
 }
 function render(){
  a=series(z,day,'fc');unit=unitOf(z);b=series(z,day,'fa')
  const before=comp
  comp=!valid(b).length
  if(comp!==before)show=!comp
  if(comp)b=series(z,G.addDays(day,-1),'fa')
  if(mode===1&&!show)mode=3
  const ip=G.imax(a),im=G.imin(a),tz=z==='UA'?'Київ':'CET'
  range.max=a.length-1
  if(h===null||h>=a.length)h=Math.max(0,ip)
  G.dateCtl($('dates'),days,day,d=>{day=d;h=null;render()})
  $('region').innerHTML=names.map(k=>'<option value="'+k+'">'+G.NAME[k]+'</option>').join('')
  $('region').value=z
  function select(k){z=k;G.memo.set('home',k);h=null;render()}
  $('region').onchange=e=>select(e.target.value)
  $('markets').innerHTML=names.map(k=>{
   const v=series(k,day,'fc'),i=G.imax(v),sel=z===k
   return '<button data-z="'+k+'" aria-pressed="'+sel+'"><span>'+G.NAME[k]+'<small>Пік '+hr(i)+'</small></span>'+mini(v,sel)+'<b>'+fmt(mean(v))+' <small>'+unitOf(k)+'</small></b></button>'
  }).join('')
  $('markets').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{select(btn.dataset.z);$('price').scrollIntoView({block:'start'})})
  $('cur').hidden=z!=='UA'
  G.seg($('cur'),[['loc','грн'],['eur','€']],cur,k=>{cur=k;G.memo.set('cur',k);render()})
  G.seg($('modes'),G.priceModes,String(mode),k=>{mode=+k;G.memo.set('mode',k);if(mode===1)show=true;render()})
  $('mobile-mode').value=mode
  $('mobile-mode').onchange=e=>$('modes').querySelector('[data-k="'+e.target.value+'"]').click()
  $('ct').textContent=unit+'/МВт·год'
  $('zone').textContent=tz
  const prior=G.dShort(G.addDays(day,-1)),label=comp?'Ціна '+prior:'Факт'
  $('actual').innerHTML='<i></i>'+label
  $('actual').setAttribute('aria-pressed',show)
  $('actual').onclick=()=>{show=!show;render()}
  const err=valid(a.map((x,i)=>x!=null&&b[i]!=null?Math.abs(x-b[i]):null))
  const top=a.map((x,i)=>[x,i]).filter(([x])=>x!=null).sort((a,b)=>b[0]-a[0]).slice(0,3).map(p=>hr(p[1])).join(', ')
  const ib=G.imax(b)
  $('average').textContent=fmt(mean(a))
  $('stats').innerHTML=[['Мінімум, '+hr(im),fmt(a[im])],['Максимум, '+hr(ip),fmt(a[ip])],...(show?[[(comp?'Пік '+prior+', ':'Пік факту, ')+hr(ib),fmt(b[ib])]]:[]),['Розмах прогнозу',fmt(ip<0?null:a[ip]-a[im])]].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+' '+unit+'</b></div>').join('')
  $('mae').textContent=comp?'немає факту':fmt(mean(err))+' '+unit+(err.length<a.length?' за '+err.length+' год':''); $('srcl').textContent=G.src([z])+' '+(comp?(show?'Порівняння з цінами за '+prior+'.':'Фактичних цін за цю добу ще немає.'):'Сума абсолютних похибок за годинами '+fmt(err.length?G.sum(err):null)+' '+unit+'/МВт·год. Абсолютна похибка від 50 € за МВт·год у '+err.filter(x=>x>=(unit==='€'?50:50*D.days[day].kurs)).length+' з '+err.length+' годин.')+(show&&ip>=0&&b[ib]?' Різниця між піками '+G.pct((a[ip]/b[ib]-1)*100)+'.':'')
  $('peaks').textContent=top
  $('dateName').textContent=G.dWd(day)
  $('axisZone').textContent=tz
  $('timeTicks').innerHTML=a.map((x,i)=>'<i class="'+(i%3===0?'full':'')+'"></i>').join('')
  pick(h)
 }
 function pick(i){
  h=i;range.value=h
  let delta=a[h]!=null&&b[h]!=null?G.sgn(a[h]-b[h],1):'—'
  $('panel').innerHTML='<b>'+hr(i)+'<i>–'+hr(i+1)+'</i></b><span>Прогноз <b>'+fmt(a[i])+'</b></span>'+(show?'<span>'+$('actual').textContent+' <b>'+fmt(b[i])+'</b></span><span>'+(comp?'Зміна':'Похибка')+' <b>'+delta+'</b></span>':'')
  $('timeTicks').style.setProperty('--hour',100*(i+.5)/a.length+'%')
  range.setAttribute('aria-valuetext',hr(i)+' – '+hr(i+1))
  $('before').disabled=i===0;$('after').disabled=i===a.length-1
  draw()
 }
 function draw(){
  plot.dataset.actual=$('actual').textContent;plot.dataset.diff=comp?'Зміна до '+G.dShort(G.addDays(day,-1)):'Похибка: прогноз − факт';G.priceChart(plot,a,b,show,h,mode,a.map((_,i)=>hr(i)),pick)
 }
 $('before').onclick=()=>pick(Math.max(0,h-1));$('after').onclick=()=>pick(Math.min(a.length-1,h+1))
 range.oninput=()=>pick(+range.value)
 const pl=D.d2?.PL
 if(pl)$('poland').innerHTML='<b>Польща, '+G.dLong(D.d2.date)+' (на дві доби наперед)</b><span>Середня '+fmt(mean(pl))+' €/МВт·год</span><span>Пік '+fmt(pl[G.imax(pl)])+' € о '+hr(G.imax(pl))+' CET</span>'
 else $('poland').hidden=true
 render();new ResizeObserver(draw).observe(plot)
}).catch(e=>G.err(document.getElementById('markets'),e))
