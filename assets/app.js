let viewSearch=null
function saveView(params){
  const value=new URLSearchParams(params).toString()
  if(viewSearch===value)return
  const initial=viewSearch===null
  viewSearch=value
  if(initial&&!['market','day','lead','mode','unit','set','series','step','from','to'].some(k=>new URLSearchParams(location.search).has(k)))return
  if(location.search.slice(1)!==value)try{history.replaceState(null,'','?'+value+location.hash)}catch{}
}
const G = (() => {
  const NAV = [['index.html', 'Прогноз'], ['accuracy.html', 'Точність'], ['spreads.html', 'Між ринками'], ['battery.html', 'Батареї'], ['market.html', 'Стан ринку'], ['supply.html', 'Генерація'], ['data.html', 'Дані'], ['about.html', 'Про модель']];
  const ICO = {"index.html": "M2 13V8h3v5M7 13V3h3v10M12 13V6h2v7", "accuracy.html": "M8 2a6 6 0 1 0 6 6M8 5a3 3 0 1 0 3 3M8 8l6-6", "spreads.html": "M2 5h11l-3-3M14 11H3l3 3", "battery.html": "M1 4h12v8H1zM13 7h2v2h-2M4 6v4M7 6v4", "market.html": "M1 10c3-6 5 3 8-3s4-3 6-2M1 14h14", "supply.html": "M9 1L3 9h4l-1 6 7-9H8z", "data.html": "M1 2h14v12H1zM1 6h14M1 10h14M6 6v8", "about.html": "M8 1a7 7 0 1 0 .1 0M8 7v5M8 4v1"};
  const MON = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  const WD = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  const NAME = { UA: 'Україна', HU: 'Угорщина', RO: 'Румунія', RS: 'Сербія', PL: 'Польща', SK: 'Словаччина', DE: 'Німеччина', AT: 'Австрія', BG: 'Болгарія', CZ: 'Чехія', GR: 'Греція', HR: 'Хорватія', SI: 'Словенія', IT: 'Італія', MD: 'Молдова', BA: 'Боснія і Герцеговина', ME: 'Чорногорія', MK: 'Північна Македонія', LT: 'Литва', SE: 'Швеція', eu: 'ЄС загалом' };
  const COL = { UA: 'var(--UA)', HU: 'var(--HU)', RO: 'var(--RO)', RS: 'var(--RS)', PL: 'var(--PL)', SK: 'var(--SK)', DE: 'var(--DE)' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (v, d = 0) => v == null || isNaN(v) ? '—' : Number(v).toLocaleString('uk-UA', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = v => v == null || !isFinite(v) ? '—' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',') + ' %';
  const sgn = (v, d = 0) => v == null || isNaN(v) ? '—' : (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);
  const pd = x => { const [y, m, d] = x.split('-').map(Number); return { y, m, d, w: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
  const dLong = x => { const q = pd(x); return q.d + ' ' + MON[q.m - 1]; };
  const dWd = x => WD[pd(x).w];
  const dShort = x => { const q = pd(x); return String(q.d).padStart(2, '0') + '.' + String(q.m).padStart(2, '0'); };
  const addDays = (x, n) => { const q = pd(x); const t = new Date(Date.UTC(q.y, q.m - 1, q.d + n)); return t.toISOString().slice(0, 10); };
  const todayKyiv = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Budapest'}).format(new Date());
  const kyivH = h => (h % 24) + 1;
  const clock = (i, n) => n === 23 && i >= 2 ? i + 1 : n === 25 && i >= 3 ? i - 1 : i;
  const sameHour = (p, n) => p && Array.from({ length: n }, (_, i) => { const h = clock(i, n); for (let j = 0; j < p.length; j++) if (clock(j, p.length) === h) return p[j]; return null; });
  const sum = a => a.reduce((s, x) => s + (x || 0), 0);
  const imax = a => { let i = -1; a.forEach((v, j) => { if (v != null && (i < 0 || v > a[i])) i = j; }); return i; };
  const imin = a => { let i = -1; a.forEach((v, j) => { if (v != null && (i < 0 || v < a[i])) i = j; }); return i; };
  const link = u => u === 'index.html' ? './' : u.replace(/\.html$/, '');
  function themeSwitch(h) {
    const root = document.documentElement, btns = h.querySelectorAll('.theme-switch');
    const label = () => btns.forEach(b => { const dark = root.dataset.theme === 'dark'; b.textContent = dark ? 'Світла тема' : 'Темна тема'; });
    btns.forEach(b => b.onclick = () => {
      root.classList.add('theme-change');
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      getComputedStyle(root).color;
      setTimeout(() => root.classList.remove('theme-change'), 60);
      try { localStorage.setItem('gc-theme', root.dataset.theme); } catch (e) { }
      label();
    });
    label();
  }
  function shell(active) {
    if (location.hostname === 'gridcast.com.ua' && location.pathname.endsWith('.html')) history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
    const h = document.getElementById('hdr'), f = document.getElementById('ftr');
    if (h) h.innerHTML = `<header class="top"><div class="wrap"><a class="logo" href="./"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 34" width="35" height="33" aria-hidden="true"><path fill="none" stroke="var(--acc)" stroke-width="4" d="M31 10V7Q31 4 28 4H12Q5 4 5 11V23Q5 30 12 30H28Q31 30 31 27V17H21V23"/><path fill="var(--acc)" d="M11 17h4v6h-4zM16 11h4v12h-4z"/></svg>gridcast</a>
      <nav class="menu" aria-label="Розділи">${NAV.map(([u, n]) => `<a href="${link(u)}" data-page="${u}" class="${u === active ? 'on' : ''}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${ICO[u]}"/></svg>${n}</a>`).join('')}<button type="button" class="theme-switch"></button></nav>
      <div class="upd"><span class="dot"></span><span id="upd">…</span></div><button type="button" class="theme-switch"></button><button class="menu-toggle btn" aria-controls="atlas-menu" aria-expanded="false">Меню</button></div></header>`;
    if (h) {
      themeSwitch(h);
      const nav = h.querySelector('nav'), toggle = h.querySelector('.menu-toggle');
      nav.id = 'atlas-menu';
      nav.querySelector('.on')?.setAttribute('aria-current','page');
      const setOpen = open => {
        nav.classList.toggle('expanded', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Закрити' : 'Меню';
      };
      document.addEventListener('pointerdown',e=>{if(nav.classList.contains('expanded')&&!h.contains(e.target))setOpen(false)})
      toggle.onclick = () => setOpen(!nav.classList.contains('expanded'));
      matchMedia('(max-width:970px)').addEventListener('change',()=>setOpen(false))
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && nav.classList.contains('expanded')){setOpen(false); toggle.focus({preventScroll:true})} });
    }
    if (f) f.innerHTML = `<footer><div class="wrap"><span>Прогноз має інформаційний характер і не є торговою чи інвестиційною порадою.</span><span>Дані: ENTSO-E, HUPX, OPCOM, SEEPEX, TGE, OKTE, ОР України, Open-Meteo, AGSI, JAO, НЕК «Укренерго», hydroinfo.hu</span><span id="upd-all"></span></div></footer>`;
  }
  const memo = (() => {
    const read = () => { try { const m = JSON.parse(localStorage.getItem('gc-view')); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; } };
    return { get: (k, allowed, def) => { const v = read()[k]; return allowed.includes(v) ? v : def; },
      set: (k, v) => { const m = read(); if (m[k] === v) return; m[k] = v; try { localStorage.setItem('gc-view', JSON.stringify(m)); } catch (e) { } } };
  })();
  const PART = { forecast: 'прогноз і факт', bess: 'батареї', market: 'паливо, вітер і сонце', supply: 'генерація, запаси й обміни', cross: 'ціни перетинів' };
  const MAIN = { 'battery.html': 'bess', 'market.html': 'market', 'supply.html': 'supply', 'about.html': 'supply' };
  const STAT = {};
  let lead = null;
  function status(name) {
    if (name) lead = name;
    const key = lead || MAIN[document.querySelector('nav.menu a.on')?.dataset.page] || 'forecast', made = STAT[key];
    const at = m => { const [d, t] = m.split(' '); return [dShort(d), t]; };
    const u = document.getElementById('upd'), all = document.getElementById('upd-all'), bad = Object.keys(STAT).filter(k => STAT[k] === false);
    if (u && made) { const [d, t] = at(made); u.innerHTML = `<span class="long">Оновлено </span>${d}<span class="long"> о</span> ${t} CET`; }
    else if (u && made === false) u.textContent = 'Немає даних';
    u?.parentElement.classList.toggle('bad', bad.length > 0);
    if (all) all.textContent = 'Оновлено (CET): ' + Object.keys(PART).filter(k => k in STAT).map(k => PART[k] + ' — ' + (STAT[k] ? at(STAT[k]).join(' ') : 'не завантажилось')).join('; ') + '.';
    if (!bad.length) return;
    let box = document.getElementById('load-alert');
    if (!box) {
      box = document.createElement('div'); box.id = 'load-alert'; box.setAttribute('role', 'alert');
      box.innerHTML = '<span></span><button class="btn">Спробувати ще раз</button>';
      box.lastChild.onclick = () => location.reload(); document.querySelector('main').prepend(box);
    }
    box.firstChild.textContent = 'Не завантажилось: ' + bad.map(k => PART[k] || k).join('; ') + '. Частина сторінки може бути порожньою.';
  }
  const failed = name => STAT[name] === false;
  async function read(name, extra) {
    const r = await fetch('data/' + name + '.json?v=' + Math.floor(Date.now() / 300000) + extra, { signal: AbortSignal.timeout?.(20000) });
    if (!r.ok) throw new Error(name + ': ' + r.status);
    return r.json();
  }
  async function load(name) {
    let j;
    try { j = await read(name, ''); }
    catch (e) {
      await new Promise(ok => setTimeout(ok, 1500));
      try { j = await read(name, '&r=1'); } catch (e2) { STAT[name] = false; status(); throw e2; }
    }
    if (j.made) { STAT[name] = j.made; status(); }
    if (!SEEN[name]) { SEEN[name] = j.made; watch(name); }
    return j;
  }
  const SEEN = {};
  function watch(name) {
    setInterval(async () => {
      if (document.hidden || document.getElementById('fresh')) return;
      try {
        const j = await (await fetch('data/' + name + '.json?t=' + Date.now())).json();
        if (j.made && j.made !== SEEN[name]) {
          const b = document.createElement('button'); b.id = 'fresh'; b.className = 'fresh'; b.textContent = 'Є нові дані — оновити';
          b.onclick = () => location.reload(); document.body.appendChild(b);
        }
      } catch (e) { }
    }, 300000);
  }
  const priceModes=[['3','Бари'],['0','Лінія'],['1','Різниця'],['2','Сходинки']]
  const mint='var(--acc)', sand='var(--fact)', blue='var(--cool)'
  const hourNumber=(i,n=24)=>String(clock(i,n)+1)+(n===25&&i===2?'A':n===25&&i===3?'B':'')
  const tick=(i,n)=>'Година '+hourNumber(i,n)
  const hourLabel=tick
  const vector=(values,color,name,extra={})=>({vals:values||[],color,name,...extra})
  const num=v=>Number.isFinite(v)?Number(v).toLocaleString('uk-UA',{maximumFractionDigits:2}):'—'
  const colorAt=(s,i)=>typeof s.color==='function'?s.color(i):s.color
  function scaleTicks(min,max,bar){
    if(bar){min=Math.min(0,min);max=Math.max(0,max)}
    if(min===max){max+=1;if(!bar)min-=1}
    const raw=(max-min)/4,k=10**Math.floor(Math.log10(raw))
    const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*k>=raw)||10)*k
    return [Math.floor(min/step)*step,Math.ceil(max/step)*step,step]
  }
  const svgText=(x,y,t,anchor='middle',fill='var(--mut)')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+fill+'">'+esc(t)+'</text>'
  const line=(x,y,x2,y2,c,w=1,dash='')=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
  const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="var(--bg)" stroke-width="1.6"/>'

  const LIMITS={PLN:[500,750,1000,1500,2000,3000,4000],UAH:[8000,12000,16000,20000],EUR:[250,500,750,1000]}
  const preferred={PLN:memo.get('limPLN',LIMITS.PLN,0),UAH:memo.get('limUAH',LIMITS.UAH,0),EUR:memo.get('limEUR',LIMITS.EUR,0)}
  function priceAxis(svg,o,min,max){
    if(!o.price&&!o.fixedPrice){
      svg.priceAxis=null
      return null
    }
    const local=svg.id==='canvas'?document.getElementById('ct').textContent.includes('грн'):svg.id==='pr-price'&&document.querySelector('#zs .on')?.dataset.k==='UA'
    const pln=svg.id==='canvas'&&document.getElementById('ct').textContent.includes('zł')
    const key=local?'UAH':pln?'PLN':'EUR',choices=LIMITS[key]
    svg.setLimit=value=>{preferred[key]=value;memo.set('lim'+key,value);paint(svg,svg.config)}
    if(!preferred[key]&&o.kind==='hourbars'){
      const other=(o.axisReference||[]).filter(Number.isFinite)
      const lo=Math.min(min,...other),hi=Math.max(max,...other)
      const levels=local?[4000,6000,8000,10000,12000,16000,20000,24000]:pln?[250,400,500,600,750,800,1000,1200,1500,2000,3000,4000]:[100,150,200,250,300,400,500,600,800,1000]
      const top=levels.find(x=>x>=hi*(svg.id==='canvas'&&matchMedia('(max-width:700px)').matches?1.025:1.04))||Math.ceil(hi*1.04/1000)*1000
      const step=top===250&&svg.id==='canvas'&&matchMedia('(max-width:700px)').matches?50:top%5===0&&top%4!==0?top/5:top/4
      const bottom=lo<0?Math.floor(lo/step)*step:0
      svg.priceAxis={key,choices,limit:0,top,bottom,min,max,unit:local?'грн':pln?'zł':'€'}
      return [bottom,top,step]
    }
    if(!preferred[key]){
      const other=(o.axisReference||[]).filter(Number.isFinite)
      const lo=Math.min(min,...other),hi=Math.max(max,...other)
      const steps=local?[100,150,200,250,300,400,500,600,800,1000,1500,2000,2500,3000,4000,5000,6000,8000,10000]:[20,25,30,40,50,60,75,100,125,150,200,250,300,400,500]
      const pad=(hi-lo)*.08
      let step=steps.find(x=>(hi-lo+2*pad)<=4*x)||Math.ceil((hi-lo+2*pad)/4)
      const floor=lo>=0?Math.max(0,lo-pad):lo-pad
      let bottom=Math.round(((lo+hi)/2-2*step)/step)*step
      if(lo>=0)bottom=Math.max(0,bottom)
      bottom=Math.min(bottom,Math.floor(floor/step)*step)
      const top=Math.max(bottom+4*step,Math.ceil((hi+pad)/step)*step)
      svg.priceAxis={key,choices,limit:0,top,bottom,min,max,unit:local?'грн':pln?'zł':'€'}
      return [bottom,top,step]
    }
    const limit=preferred[key],top=choices.find(v=>v>=max&&v>=limit)||Math.ceil(max/choices.at(-1))*choices.at(-1)
    const step=top===250?50:top===750?150:top===1000?200:top===500?100:top/4
    const bottom=min<0?Math.floor(min/step)*step:0
    svg.priceAxis={key,choices,limit,top,bottom,min,max,unit:local?'грн':pln?'zł':'€'}
    return [bottom,top,step]
  }
  function paint(svg,o){
    svg.refreshDelta=()=>paint(svg,svg.config)
    const withDiff=svg.id!=='pr-price'&&svg.id!=='chart-dataset'&&svg.showDelta===true||(svg.id!=='pr-price'&&o.price&&o.series.length>1&&['line','hourbars'].includes(o.kind))
    svg.style.minHeight=withDiff?'220px':''
    const w=svg.clientWidth,H=svg.clientHeight
    if(!w||!H)return
    const em=parseFloat(getComputedStyle(svg).fontSize)
    const {labels,series,band,kind}=o,n=labels.length,bar=['columns','stack','balance'].includes(kind)
    const values=series.flatMap(s=>s.vals).concat(band?.lo||[],band?.hi||[]).filter(Number.isFinite)
    if(!n||!values.length){svg.priceAxis=null;svg.plotBox=null;const message=o.emptyText||'Немає значень за цей період';svg.setAttribute('aria-valuetext',message);svg.innerHTML=svgText(w/2,H/2,message);return}
    if(kind==='stack')values.push(...labels.map((_,i)=>sum(series.map(s=>s.vals[i]))))
    const compact=o.hours&&n>=23&&n<=25&&labels.every(t=>/^Година \d{1,2}[AB]?$/.test(t))
    const [low,high,step]=priceAxis(svg,o,Math.min(...values),Math.max(...values))||scaleTicks(Math.min(...values),Math.max(...values),bar)
    const small=matchMedia('(max-width:700px)').matches
    const ctx=svg.metrics68??=document.createElement('canvas').getContext('2d')
    ctx.font='500 '+em+'px '+getComputedStyle(svg).fontFamily
    const i=Math.max(0,Math.min(n-1,o.sel??0)),L=small?46:54,R=w-(small?3:10),B=H-(withDiff?85:27),T=compact?10:29,dx=(R-L)/n
    svg.plotBox={L,R,dx}
    const X=j=>L+dx*(j+.5),Y=v=>B-(v-low)/(high-low)*(B-T)
    const point=x=>Math.round(x*10)/10
    let g=''
    const mix=!!o.mix
    const parts=mix?series.slice(0,2):series
    const total=kind==='stack'||mix?labels.map((_,j)=>parts.every(s=>Number.isFinite(s.vals[j]))?sum(parts.map(s=>s.vals[j])):null):series[0].vals
    const spread=svg.id==='chart-dataset'&&series.length>1
    const valid=total.filter(Number.isFinite),mean=valid.length?sum(valid)/valid.length:0
    const rel=o.price&&series.length>=2
    const delta=total.map((v,k)=>{if(spread){const a=series.map(s=>s.vals[k]);return a.every(Number.isFinite)?Math.max(...a)-Math.min(...a):null}let ref=rel?series[1].vals[k]:kind==='balance'?total[k-1]:mean;return Number.isFinite(v)&&Number.isFinite(ref)?v-ref:null})
    const shade=v=>v>=0?'var(--acc)':'var(--neg)'
    for(let j=low;j<=high+step*.001;j+=step){
      let y=Y(j)
      g+=line(L,y,R,y,Math.abs(j)<.0001?'var(--axis)':'var(--grid)',1,'')
      const label=num(Math.abs(j)<.0001?0:j),x=L-(small?5:8)
      const tickText=svgText(x,y+4,label,'end')
      g+=ctx.measureText(label).width>x-1?tickText.replace('<text ','<text textLength="'+(x-1)+'" lengthAdjust="spacingAndGlyphs" '):tickText
    }
    let end=-100
    const times=o.hours&&n>=23&&n<=25
    const selected=String(labels[i]).replace(/^Година /,'')
    const sw=Math.max(22,9+selected.length*8),sx=Math.min(w-sw/2-1,Math.max(sw/2+1,X(i)))
    for(let j=0;j<n;j++){
      const t=String(labels[j]||'').replace(/^Година /,'')
      if(!t||times&&j&&j!==n-1&&((j+1)%(w<460?6:w<680?4:w<830?2:1)!==0||(n-1-j)*dx<31))continue
      const half=Math.max(12,String(t).length*em*.315)
      const x=Math.max(L,half+2,Math.min(w-half-2,X(j)))
      if(compact&&Math.abs(sx-x)<sw/2+half+3)continue
      if(x-half<end+(times?7:13))continue
      g+=svgText(x,H-7,t);end=x+half
    }
    if(compact){
      g+='<rect x="'+(sx-sw/2)+'" y="'+(H-22)+'" width="'+sw+'" height="21" rx="4" fill="'+mint+'"/>'+svgText(sx,H-7,selected,'middle','var(--on-acc)')
    }
    const path=(arr,stairs=false)=>{
      let p=''
      arr.forEach((v,j)=>{
        if(!Number.isFinite(v))return
        const first=!j||!Number.isFinite(arr[j-1])
        p+=stairs?((first?'M'+point(L+j*dx)+' ':'V')+point(Y(v))+'H'+point(L+(j+1)*dx)):((first?'M':'L')+point(X(j))+' '+point(Y(v)))
      })
      return p
    }
    if(band?.lo&&band?.hi){
      let run=[]
      for(let j=0;j<=n;j++){
        if(j<n&&Number.isFinite(band.lo[j])&&Number.isFinite(band.hi[j]))run.push(j)
        else if(run.length){
          const pts=run.map(k=>X(k)+','+Y(band.hi[k])).concat(run.reverse().map(k=>X(k)+','+Y(band.lo[k])))
          g+='<polygon points="'+pts.join(' ')+'" fill="var(--band)" opacity=".17"/>';run=[]
        }
      }
    }
    if(o.markEmpty)total.forEach((v,j)=>{
      if(!Number.isFinite(v))g+=svgText(X(j),Y(0)-6,'×','middle','var(--mut)')
      else if(!v)g+=line(X(j)-Math.min(7,dx*.3),Y(0),X(j)+Math.min(7,dx*.3),Y(0),'var(--acc)',2)
    })
    const guide=X(i)
    if(withDiff){
     const zero=B+44,amp=Math.max(.001,...delta.filter(Number.isFinite).map(Math.abs))
     let caption=spread?'Максимум − мінімум':rel?o.diffName||'Прогноз − '+series[1].name.toLowerCase():kind==='balance'?(o.hours?'Зміна за годину':'Зміна за добу'):(kind==='stack'||mix?'Сума':o.price?'Прогноз':series.length>1?series[0].name:'Значення')+' − середнє'
     caption=caption.replace(/^, /,'').slice(0,w<480?26:60)
     g+=svgText(L,B+20,caption,'start')+svgText(R,B+20,delta[i]==null?'—':sgn(delta[i],o.digits===2?0:1),'end',shade(delta[i]))
     g+=line(L,zero,R,zero,'var(--axis)')
     delta.forEach((v,j)=>{if(v!=null)g+=line(X(j),zero,X(j),zero-17*v/amp,shade(v),Math.max(.65,Math.min(14,dx*.72)))})
     g+=line(guide,B+25,guide,zero+18,'var(--ink)',1,'2 3')
    }

    if(bar||kind==='hourbars')g+='<rect x="'+(guide-dx/2)+'" y="'+T+'" width="'+dx+'" height="'+(B-T)+'" fill="'+mint+'" opacity=".09"/>'
    if(bar){
      const count=o.overlay?1:Math.max(1,series.filter(s=>!s.outline).length)
      labels.forEach((_,j)=>{
        let base=0,idx=-1
        series.forEach(s=>{
          if(!s.outline)idx++
          const val=s.vals[j]
          if(!Number.isFinite(val)||val===0)return
          const c=colorAt(s,j),stack=kind==='stack',solo=stack||o.overlay
          const cw=dx*.79/(solo?1:count),bw=Math.max(.5,cw*(s.outline?.98:.89)),x=X(j)+(solo?0:(idx-(count-1)*.5)*cw)-bw/2
          const y0=Y(base),y1=Y(base+val)
          g+='<rect x="'+x+'" y="'+Math.min(y0,y1)+'" width="'+bw+'" height="'+Math.abs(y0-y1)+'" rx="'+(stack?0:Math.min(2,bw/4))+'" fill="'+(s.outline?'none':c)+'" stroke="'+(s.outline?c:'none')+'" stroke-width="1.5" opacity="'+(i===j||s.outline?1:.72)+'"/>'
          if(stack)base+=val
        })
      })
    }else if(kind==='hourbars'){
      const bw=Math.max(2,dx*(compact ? .66 : .62))
      labels.forEach((_,j)=>{
        const v=series[0].vals[j],actual=series[o.compare?2:1]?.vals[j],x=X(j)
        if(Number.isFinite(v)){
         const y=Y(v),base=Y(0)
         g+='<rect x="'+(x-bw/2)+'" y="'+Math.min(base,y)+'" width="'+bw+'" height="'+Math.abs(base-y)+'" fill="'+mint+'" fill-opacity="'+(j===i?1:.37)+'"/>'
         g+=line(x-bw/2,y,x+bw/2,y,mint,2.4)
        }
        if(Number.isFinite(actual)){
         if(Number.isFinite(v)&&actual>v)g+=line(x,Y(actual),x,Y(v),sand,j===i?2:1.6)
         g+=line(x-dx*.43,Y(actual),x+dx*.43,Y(actual),'var(--bg)',5)
         g+=line(x-dx*.43,Y(actual),x+dx*.43,Y(actual),sand,2.5)
        }
      })
      if(o.compare)g+='<path d="'+path(series[1].vals)+'" fill="none" stroke="var(--RS)" stroke-width="2.2" stroke-dasharray="6 3"/>'
    }else if(kind==='difference'){
      const [a,b]=series
      labels.forEach((_,j)=>{
        const f=a.vals[j],v=b?.vals[j],x=X(j)
        if(Number.isFinite(f)&&Number.isFinite(v))g+=line(x,Y(f),x,Y(v),'var(--gap)',Math.min(4,dx*.25))
        if(Number.isFinite(v))g+=dot(x,Y(v),o.compare?'var(--RS)':sand,Math.min(4,dx*.34))
        if(Number.isFinite(f))g+=line(x-dx*.32,Y(f),x+dx*.32,Y(f),mint,3)
      })
    }else{
      series.forEach((s,k)=>{
        const stairs=kind==='step',p=path(s.vals,stairs),c=colorAt(s,i)
        if(!withDiff&&!k&&o.price&&s.vals.every(Number.isFinite)){
          const id=svg.id+'-shade'

        }
        g+='<path d="'+p+'" fill="none" stroke="'+c+'" stroke-width="'+(s.dashed?(o.price?2.2:1.7):n>150?1.6:2.3)+'" stroke-dasharray="'+(s.dashed?'5 4':'')+'" stroke-linejoin="round"/>'
        if(!stairs)s.vals.forEach((v,j)=>{if(Number.isFinite(v)&&!Number.isFinite(s.vals[j-1])&&!Number.isFinite(s.vals[j+1]))g+=dot(X(j),Y(v),c,3)})
      })
    }
    const tops=kind==='hourbars'?series.map(s=>s.vals[i]).filter(Number.isFinite).map(v=>Math.min(Y(v),Y(0))):[]
    g+=line(guide,compact?T:22,guide,tops.length?Math.min(...tops):B,bar?'var(--guide)':mint,1,'3 3')
    if(!bar&&kind!=='hourbars')series.slice().reverse().forEach(s=>{if(Number.isFinite(s.vals[i]))g+=dot(guide,Y(s.vals[i]),colorAt(s,i),4.6)})
    const cap=String(o.full?.[i]||labels[i]||i+1),width=Math.min(w-8,cap.length*em*.6+18),cx=Math.max(width/2+2,Math.min(w-width/2-2,guide))
    if(!compact)g+='<rect x="'+(cx-width/2)+'" y="0" rx="3" width="'+width+'" height="20" fill="'+mint+'"/>'+svgText(cx,14.5,cap,'middle','var(--on-acc)')
    svg.innerHTML=g
    svg.setAttribute('aria-valuetext',cap+' '+series.map(s=>s.name+' '+num(s.vals[i])).join(', '))
  }
  function inspect(svg,o){
    svg.config=o
    const n=o.labels.length
    const index=Math.max(0,Math.min(n-1,o.sel??0))
    svg.setAttribute('aria-valuenow',index)
    svg.setAttribute('aria-valuemax',Math.max(0,n-1))
    svg.setAttribute('aria-label',o.title||'Графік')
    if(!svg.ready){
      svg.ready=true
      svg.classList.add('atlas-graph')
      svg.setAttribute('tabindex','0')
      svg.setAttribute('role','slider')
      svg.setAttribute('aria-valuemin','0')
      const move=j=>{
        const v=svg.config,k=Math.max(0,Math.min(v.labels.length-1,j))
        if(v.labels.length&&k!==v.sel)v.onSel(k)
      }
      const freeze=state=>{
        svg.classList.toggle('held',state)
        if(svg.releaseButton)svg.releaseButton.hidden=!state
      }
      svg.releasePoint=()=>freeze(false)
      svg.onpointerdown=svg.onpointermove=e=>{
        if(e.pointerType==='touch'&&e.type==='pointerdown')freeze(false)
        if(e.type==='pointermove'&&svg.classList.contains('held'))return
        if(e.type==='pointerdown'&&e.pointerType==='mouse'&&e.button===0)freeze(!svg.classList.contains('held'))
        const r=svg.getBoundingClientRect()
        const box=svg.plotBox;if(box)move(Math.floor((e.clientX-r.left-box.L)/box.dx))
      }
      svg.onkeydown=e=>{
        if(e.key==='Escape')freeze(false)
        if(e.key==='Enter'||e.key===' '){e.preventDefault();freeze(!svg.classList.contains('held'));return}
        const i=svg.config.sel||0
        const j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:svg.config.labels.length-1}[e.key]
        if(j!=null){e.preventDefault();move(j)}
      }
      new ResizeObserver(()=>{if(svg.isConnected)paint(svg,svg.config)}).observe(svg)
    }
    paint(svg,o)
  }
  function graph(el,o){
    let svg=el.querySelector('svg.atlas-graph')
    if(!svg){
      el.innerHTML='<svg class="atlas-graph" id="chart-'+el.id+'"></svg>'
      svg=el.firstChild
    }
    inspect(svg,o)
  }
  function bars(el,o){graph(el,{kind:'columns',...o})}
  function stack(el,o){graph(el,{kind:'stack',...o})}
  function updown(el,o){
   const series=[vector(o.vals,i=>o.vals[i]>=0?o.up:o.down,o.title)]
   if(o.ref)series.push(vector(o.ref,'var(--ink)','Еталон',{outline:true}))
   graph(el,{...o,kind:'balance',overlay:true,series})
  }
  function band(el,o){
   if(o.zero===false)return pricePanel(el,o)
   const q=o.q,series=[vector(q.cur,mint,o.name||'Цей рік')]
   if(q.prev)series.push(vector(q.prev,'var(--prev)',o.previous||'Торік',{dashed:true}))
   graph(el,{...o,labels:o.x,full:o.full||o.x.map((_,i)=>wkName(i)),series,band:q,kind:'line'})
  }
  function priceChart(plot,a,b,show,h,mode,labels,onSel,other){
   const series=[vector(a,mint,plot.dataset.lead||'Прогноз')]
   if(other)series.push(vector(other,'var(--RS)','D+2',{dashed:true}))
   if(show&&!(other&&mode===1))series.push(vector(b,sand,plot.dataset.actual||'Факт',{dashed:true}))
   plot.dataset.mode=mode;inspect(plot,{series,labels,compare:!!other,diffName:plot.dataset.diff,sel:h,onSel,price:true,axisReference:b,hours:true,title:'Погодинні ціни',kind:['line','difference','step','hourbars'][mode]})
  }

  function pricePanel(el,o){
   if(!el.querySelector('svg.price-svg')){
    el.innerHTML='<div class="seg price-switch" role="group" aria-label="Тип графіка"></div><svg class="price-svg" id="'+el.id+'-price" role="img" aria-label="Погодинні ціни"></svg><input class="price-hour" type="range" min="0" aria-label="Година">'
    const svg=el.querySelector('svg')
    el.querySelector('input').oninput=e=>el.priceState.onSel(+e.target.value)



   }
   el.priceState=o
   const n=o.x.length,svg=el.querySelector('svg'),range=el.querySelector('input'),other=o.q.prev||Array(n).fill(null),show=other.some(Number.isFinite)
   range.max=n-1;range.value=o.sel
   el.mode??=+memo.get('mode',['0','1','2','3'],'3'); if(!show&&el.mode===1)el.mode=0
   el.repaint=()=>priceChart(svg,o.q.cur,other,show,o.sel,el.mode||0,o.x.map((_,i)=>tick(i,n)),o.onSel)
   const modes=el.querySelector('.price-switch')
   if(!modes.children.length){
    seg(modes,priceModes,'3',k=>{
     el.mode=+k;memo.set('mode',k)
     update()
     el.repaint()
    })
   }
   function update(){
    if(el.narrow){el.narrow.value=el.mode;el.narrow.options[2].disabled=!el.priceState.q.prev?.some(Number.isFinite)}
    for(const button of modes.children){
      const on=+button.dataset.k===(el.mode||0)
      button.classList.toggle('on',on)
      button.setAttribute('aria-selected',on)
      button.disabled=button.dataset.k==='1'&&!el.priceState.q.prev?.some(Number.isFinite)
    }
   }
   if(!el.narrow||!el.narrow.isConnected){
    const s=el.narrow=document.createElement('select');s.className='mode-choice';s.setAttribute('aria-label','Вигляд графіка')
    s.append(...priceModes.map(([k,t])=>new Option(t,k)));s.onchange=()=>modes.children[s.selectedIndex].click()
    el.before(s)
   }
   update();el.repaint()
  }
  const lastI = a => { for (let i = a.length - 1; i >= 0; i--) if (a[i] != null) return i; return -1; };
  const weekAxis = year => Array.from({ length: 52 }, (_, i) => { const t = new Date(Date.UTC(year, 0, 1 + i * 7)), p = new Date(Date.UTC(year, 0, 1 + (i - 1) * 7)); return i === 0 || t.getUTCMonth() !== p.getUTCMonth() ? ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'][t.getUTCMonth()] : ''; });
  const WX = weekAxis(new Date().getFullYear());
  const wkName = (i,year=new Date().getFullYear()) => { const t = new Date(Date.UTC(year, 0, 1 + i * 7)); return t.getUTCDate() + ' ' + MON[t.getUTCMonth()]; };
  function niceMax(v) { if (!(v > 0)) return 1; v *= 1.05; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }
  function panel(el, t, items, hint) {
    el.innerHTML = `<span class="t num">${esc(t)}</span>` + items.map(([l, v, c]) => `<span class="it">${esc(l)} <b class="num" style="${c ? 'color:' + c : ''}">${esc(v)}</b></span>`).join('') + (hint ? `<span class="hint">${esc(hint)}</span>` : '');
  }
  function marketList(plot, source, title, caption, describe, selected, override) {
    const el=document.getElementById(plot), controls=document.getElementById(source)
    if(!el||!controls)return
    if(!el.rail){
      const chart=el.closest('.chart'),stage=document.createElement('div'),aside=document.createElement('aside')
      stage.className='chart-stage'
      stage.dataset.source=source
      aside.className='market-list'
      aside.setAttribute('aria-label',title)
      chart.before(stage)
      stage.append(chart,aside)
      const update=()=>{
        const {caption,describe,selected}=el.rail
        const buttons=[...controls.querySelectorAll('button[data-k],tr[data-k]')]
        const multi=source==='ser', dense=buttons.length>7
        let focusRow={}
        const rows=buttons.map(b=>{
          const k=b.dataset.k
          const active=selected==null?b.classList.contains('on'):String(selected)===k
          const {label,value,note,series,color}=describe(k)
          if(active)focusRow={value,note}; const name=label||b.textContent
          const icon=multi?'<i style="--key:'+esc(color)+'"></i>':''
          return '<button type="button" aria-pressed="'+active+'" data-choice="'+esc(k)+'">'+icon+
            '<span>'+esc(name)+(note?'<small>'+esc(note)+'</small>':'')+'</span>'+
            (series?profile(series):'')+'<b>'+esc(value??'—')+'</b></button>'
        }).join('')
        const props={
          zs:['Очікуваний результат за добу','', (focusRow.note||'')+' · 1 МВт'],
          rz:['Вітер і сонце · оцінка за добу','ГВт·год',''],
          gz:['Остання заповненість сховищ','%',''],
          xz:['Сальдо за добу','ГВт·год','Експорт (+) та імпорт (−)'],
          oz:['Недоступна потужність','МВт',caption],
          nz:['Виробіток АЕС','ГВт·год',caption.split(' · ')[0]+(focusRow.note?' · '+focusRow.note:'')],
          ser:['Вибрано на графіку','',document.getElementById('unit')?.textContent||''],
          xtab:['Найвища ціна перетину','€/МВт·год',focusRow.note||''],
          pairs:['Піковий спред','€/МВт·год','']
        }[source]
        if(!props)return
        let [heading,unit,detail]=props
        let number=multi?caption:focusRow.value??'—'
        if(source==='zs'){const m=number.match(/ (грн|€)$/);if(m){unit=m[1];number=number.slice(0,-m[0].length)}}
        if(el.rail.override){const info=el.rail.override;number=info.value;heading=info.title;detail=info.detail}
        const group=multi||source==='pairs'||source==='xtab'?title:'Ринки'
        const hint=multi?[caption,detail].filter(Boolean).join(' · '):source==='zs'?'Очікувано · 1 МВт':source==='oz'?caption+' · МВт':caption
        const html='<div class="rail-score"><div>'+esc(heading)+'</div><div class="figure"><strong>'+esc(number)+'</strong> '+esc(unit)+'</div>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><div class="list-heading"><h3>'+esc(group)+'</h3><p>'+esc(hint)+'</p></div>'+rows
        if(aside.content===html)return
        const key=aside.contains(document.activeElement)?document.activeElement.dataset.choice:null
        aside.content=html
        aside.classList.toggle('dense',dense)
        aside.innerHTML=html
        if(key!=null)[...aside.querySelectorAll('button')].find(b=>b.dataset.choice===key)?.focus({preventScroll:true})
      }
      aside.onclick=e=>{
        const button=e.target.closest('button[data-choice]')
        if(!button)return
        const key=button.dataset.choice
        const original=[...controls.querySelectorAll('button[data-k],tr[data-k]')].find(b=>b.dataset.k===key)
        original?.click()
      }
      el.rail={update}
    }
    Object.assign(el.rail,{caption,describe,selected,override})
    el.rail.update()
  }
  function profile(values){
    const valid=values.filter(Number.isFinite)
    if(valid.length<2)return ''
    const min=Math.min(...valid),span=Math.max(...valid)-min
    const stride=Math.ceil(values.length/160)
    const line=values.map((v,i)=>{
      if(i%stride&&v!==min&&v!==min+span&&i!==values.length-1&&Number.isFinite(values[i-1])&&Number.isFinite(values[i+1]))return ''
      if(!Number.isFinite(v))return ''
      const cmd=Number.isFinite(values[i-1])?'L':'M'
      return cmd+(i*80/(values.length-1)).toFixed(1)+' '+(span?25-22*(v-min)/span:14).toFixed(1)
    }).join('')
    return '<svg viewBox="0 0 80 28" width="70" height="28" aria-hidden="true" preserveAspectRatio="none"><path d="'+line+'" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>'
  }
  function seg(el, opts, cur, on) {
    el.innerHTML = opts.map(([k, n]) => `<button data-k="${esc(k)}" class="${k === cur ? 'on' : ''}" role="tab" aria-selected="${k === cur}">${esc(n)}</button>`).join('');
        if(['zs','tabs','mode','rz','gz','xz'].includes(el.id)){
      const select=el.mirror??=document.createElement('select')
      if(!select.isConnected){select.className='narrow-select';select.id='select-'+el.id;select.setAttribute('aria-label',el.getAttribute('aria-label'));el.before(select)}
      if(select.source!==JSON.stringify(opts)){select.replaceChildren(...opts.map(([k,n])=>new Option(n,k)));select.source=JSON.stringify(opts)}
      select.value=cur;select.onchange=()=>el.querySelectorAll('button')[select.selectedIndex]?.click()
    }
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const refocus=b===document.activeElement && b.matches(':focus-visible')
      on(b.dataset.k)
      if(refocus&&!b.isConnected)el.querySelector('.on')?.focus({preventScroll:true})
    }));
  }
  function dateCtl(el, dates, cur, on, tmLabel) {
    const last = dates[dates.length - 1];
    el.innerHTML = `<button class="btn" data-a="p" aria-label="Попередня доба">‹</button><input type="date" aria-label="Дата" min="${dates[0]}" max="${last}" value="${cur}"><button class="btn" data-a="n" aria-label="Наступна доба">›</button><button class="btn ghost" data-a="t">${esc(tmLabel || 'Остання дата')}</button>`;
    if(el.closest('.view-strip')){
      const day=document.createElement('span')
      day.className='day-name'
      day.textContent=dWd(cur)
      el.prepend(day)
    }
    const i = dates.indexOf(cur), go = d => {
      if(!dates.includes(d))return
      const focus=el.contains(document.activeElement)?document.activeElement:null
      on(d)
      if(focus&&!focus.isConnected){
       const b=focus.dataset.a && el.querySelector('[data-a="'+focus.dataset.a+'"]')
       ;(b&&!b.disabled?b:el.querySelector('input'))?.focus({preventScroll:true})
      }
    }
    el.querySelector('[data-a=p]').disabled=i<=0
    el.querySelector('[data-a=n]').disabled=i<0||i>=dates.length-1
    el.querySelector('[data-a=t]').disabled=cur===last
    el.querySelector('[data-a=p]').onclick = () => go(dates[i - 1]);
    el.querySelector('[data-a=n]').onclick = () => go(dates[i + 1]);
    el.querySelector('[data-a=t]').onclick = () => go(last);
    el.querySelector('input').onchange = e => { const input=e.target,d=input.value
      if(!dates.includes(d)){
        input.value=cur
        input.setCustomValidity('На цю дату немає даних. Виберіть іншу добу.')
        input.reportValidity()
        input.oninput=()=>input.setCustomValidity('')
        input.onblur=()=>input.setCustomValidity('')
        return
      }
      input.setCustomValidity('');go(d); };
  }
  function err(el, e) { el.innerHTML = `<div class="stub">Дані тимчасово недоступні. Спробуйте оновити сторінку пізніше.</div>`; console.error(e); }
  const SRC = { UA: 'АТ «Оператор ринку»', HU: 'HUPX', RO: 'OPCOM', RS: 'SEEPEX', PL: 'TGE', SK: 'OKTE', DE: 'EPEX SPOT' };
  const src = zs => 'Фактичні ціни — ' + zs.filter(z => SRC[z]).map(z => SRC[z] + ' (' + NAME[z] + ')').join(', ') + '.';
  return { marketList,profile,memo,status,failed,graph,tick,hourNumber,hourLabel,priceChart,priceModes,src, stack, updown, band, lastI, WX, weekAxis, wkName, NAME, COL, esc, fmt, pct, sgn, dLong, dWd, dShort, addDays, sameHour, todayKyiv, kyivH, sum, imax, imin, shell, load, bars, panel, seg, dateCtl, err, niceMax };
})();
(() => {
  const CODE = 'gridcast';
  if (!CODE || location.hostname !== 'gridcast.com.ua') return;
  window.goatcounter = { path: p => p.split('?')[0].replace(/\.html$/, '').replace(/\/index$/, '/') };
  const s = document.createElement('script');
  s.async = true; s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`; s.src = 'https://gc.zgo.at/count.js';
  document.head.append(s);
})();


G.deliveryFX=(()=>{
  const kyiv=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'})
  const cet=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Budapest',hour:'2-digit',hourCycle:'h23'})
  const cache=new WeakMap()
  return (source,day,slot)=>{
    if(!cache.has(source)){
      const book=source.nbu||{}
      cache.set(source,{dates:Object.keys(book).filter(d=>Number.isFinite(book[d])&&book[d]>0).sort().reverse(),values:new Map()})
    }
    const {dates,values}=cache.get(source)
    if(!values.has(day)){
      const mid=Date.parse(day+'T00:00:00Z')
      const first=mid-Number(cet.format(mid))*3600000
      values.set(day,Array.from({length:25},(_,i)=>{
        const delivery=kyiv.format(first+3600000*i)
        const quote=dates.find(d=>d<=delivery)
        return {delivery,quote,rate:quote?source.nbu[quote]:null}
      }))
    }
    return values.get(day)[slot]
  }
})()
G.toEUR=(source,d,i,value)=>{
  if(!Number.isFinite(value))return null
  const rate=G.deliveryFX(source,d,i)?.rate
  return rate?value/rate:null
}
G.fxNote=(source,day,slot)=>{
  const fx=G.deliveryFX(source,day,slot)
  return !fx?.rate?' Курс НБУ недоступний.':' '+(fx.quote===fx.delivery?'Курс НБУ':'Останній відомий курс НБУ')+' за '+G.dShort(fx.quote)+' — '+G.fmt(fx.rate,4)+' грн/€.'
}
