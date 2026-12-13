/* Gridcast — спільне для всіх сторінок: шапка, дані, формати, графік-стовпчики з вікном при наведенні. */
const G = (() => {
  const NAV = [['index.html', 'Прогноз'], ['accuracy.html', 'Точність'], ['spreads.html', 'Між ринками'], ['battery.html', 'Батареї'], ['market.html', 'Стан ринку'], ['data.html', 'Дані'], ['about.html', 'Про проєкт']];
  const MON = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  const WD = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  const NAME = { UA: 'Україна', HU: 'Угорщина', RO: 'Румунія', RS: 'Сербія', PL: 'Польща', SK: 'Словаччина', DE: 'Німеччина' };
  const COL = { UA: '#F1F5F9', HU: '#22D3C5', RO: '#6EA8FE', RS: '#B794F6', PL: '#FF8A65', SK: '#FBBF77', DE: '#9AE6B4' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (v, d = 0) => v == null || isNaN(v) ? '—' : Number(v).toLocaleString('uk-UA', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = v => v == null || !isFinite(v) ? '—' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',') + ' %';
  const sgn = (v, d = 0) => v == null || isNaN(v) ? '—' : (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);
  const pd = x => { const [y, m, d] = x.split('-').map(Number); return { y, m, d, w: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
  const dLong = x => { const q = pd(x); return q.d + ' ' + MON[q.m - 1]; };
  const dWd = x => WD[pd(x).w];
  const dShort = x => { const q = pd(x); return String(q.d).padStart(2, '0') + '.' + String(q.m).padStart(2, '0'); };
  const addDays = (x, n) => { const q = pd(x); const t = new Date(Date.UTC(q.y, q.m - 1, q.d + n)); return t.toISOString().slice(0, 10); };
  const todayKyiv = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(new Date());
  const kyivH = h => (h % 24) + 1;
  const sum = a => a.reduce((s, x) => s + (x || 0), 0);
  const imax = a => { let i = -1; a.forEach((v, j) => { if (v != null && (i < 0 || v > a[i])) i = j; }); return i; };
  const imin = a => { let i = -1; a.forEach((v, j) => { if (v != null && (i < 0 || v < a[i])) i = j; }); return i; };
  function shell(active) {
    const h = document.getElementById('hdr'), f = document.getElementById('ftr');
    if (h) h.innerHTML = `<header class="top"><div class="wrap"><a class="logo" href="index.html"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFD000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>Gridcast</a>
      <nav class="menu" aria-label="Розділи">${NAV.map(([u, n]) => `<a href="${u}" class="${u === active ? 'on' : ''}">${n}</a>`).join('')}</nav>
      <div class="upd"><span class="dot"></span><span id="upd">…</span></div></div></header>`;
    if (f) f.innerHTML = `<footer><div class="wrap"><span>Прогноз має інформаційний характер і не є торговою чи інвестиційною порадою.</span><span>Дані: ENTSO-E, HUPX, OPCOM, SEEPEX, TGE, OKTE, ОР України, Open-Meteo, AGSI</span></div></footer>`;
  }
  async function load(name) {
    const r = await fetch('data/' + name + '.json?v=' + Math.floor(Date.now() / 300000));
    if (!r.ok) throw new Error(name + ': ' + r.status);
    const j = await r.json();
    const u = document.getElementById('upd');
    if (u && j.made) { const [d, t] = j.made.split(' '); u.textContent = 'Оновлено ' + dShort(d) + ' о ' + t + ' CET'; }
    if (!SEEN[name]) { SEEN[name] = j.made; watch(name); }
    return j;
  }
  /* Нові дані: раз на 5 хв перевіряємо файл; якщо змінився — кнопка «Є нові дані» (без примусового перезавантаження). */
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
  /* Стовпчики: series = [{vals, color, outline}], labels, sel, onSel, max. Вікно над графіком — окремо (panel). */
  function bars(el, o) {
    const n = o.labels.length, mx = o.max || Math.max(1, ...o.series.flatMap(s => s.vals.filter(v => v != null).map(Math.abs)));
    const top = niceMax(mx);
    const H = v => v == null ? 0 : Math.max(0, v) / top * 100;
    // «Вузько» — коли на один стовпчик лишається < 5 пікселів (телефон вертикально); горизонтально стовпчики стоять поруч, як на комп'ютері.
    const narrow = o.overlay || o.series.length > 2 && (el.clientWidth || innerWidth) / n / o.series.length < 5;
    let html = `<div class="plot"><div class="axis"><span class="num">${fmt(top)}</span><span class="num">${fmt(top / 2)}</span><span>0</span></div><div class="area"><div class="bars">`;
    for (let i = 0; i < n; i++) {
      html += `<div class="col${i === o.sel ? ' on' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(o.labels[i])}">`;
      // Вузький екран (телефон вертикально): контур факту накладаємо на попередній стовпчик, а не ставимо поруч — інакше 3–4 стовпчики на годину не вміщаються.
      let open = false;
      o.series.forEach((s, k) => {
        const c = typeof s.color === 'function' ? s.color(i) : s.color, h = H(s.vals[i]).toFixed(1);
        if (s.outline && narrow) { html += `<i class="o ov" style="height:${h}%"></i>`; return; }
        if (open) { html += '</span>'; open = false; }
        const nx = o.series[k + 1];
        if (narrow && !s.outline && nx && nx.outline) { html += '<span class="g">'; open = true; }
        html += s.outline ? `<i class="o" style="height:${h}%;border-color:${c};background:${c}22"></i>` : `<i style="height:${h}%;background:${c}"></i>`;
      });
      if (open) html += '</span>';
      html += '</div>';
    }
    html += `</div><div class="labs">${o.labels.map(l => `<span class="num">${esc(l)}</span>`).join('')}</div></div></div>`;
    el.innerHTML = html;
    el.querySelectorAll(".col").forEach(c => { const f = () => { if (+c.dataset.i !== o.sel) o.onSel(+c.dataset.i); }; c.addEventListener('mouseenter', f); c.addEventListener('click', f); c.addEventListener('focus', f); });
  }
  function niceMax(v) { if (!(v > 0)) return 1; v *= 1.05; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }
  function panel(el, t, items, hint) {
    el.innerHTML = `<span class="t num">${esc(t)}</span>` + items.map(([l, v, c]) => `<span class="it">${esc(l)} <b class="num" style="${c ? 'color:' + c : ''}">${esc(v)}</b></span>`).join('') + (hint ? `<span class="hint">${esc(hint)}</span>` : '');
  }
  function seg(el, opts, cur, on) {
    el.innerHTML = opts.map(([k, n]) => `<button data-k="${esc(k)}" class="${k === cur ? 'on' : ''}" role="tab" aria-selected="${k === cur}">${esc(n)}</button>`).join('');
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => on(b.dataset.k)));
  }
  function dateCtl(el, dates, cur, on, tmLabel) {
    const last = dates[dates.length - 1];
    el.innerHTML = `<button class="btn" data-a="p" aria-label="Попередня доба">‹</button><input type="date" aria-label="Дата" min="${dates[0]}" max="${last}" value="${cur}"><button class="btn" data-a="n" aria-label="Наступна доба">›</button><button class="btn ghost" data-a="t">${esc(tmLabel || 'Завтра')}</button>`;
    const i = dates.indexOf(cur), go = d => { if (dates.includes(d)) on(d); };
    el.querySelector('[data-a=p]').onclick = () => go(dates[i - 1]);
    el.querySelector('[data-a=n]').onclick = () => go(dates[i + 1]);
    el.querySelector('[data-a=t]').onclick = () => go(last);
    el.querySelector('input').onchange = e => { let d = e.target.value; if (!dates.includes(d)) d = dates.filter(x => x <= d).pop() || dates[0]; go(d); };
  }
  function err(el, e) { el.innerHTML = `<div class="stub">Дані тимчасово недоступні. Спробуйте оновити сторінку пізніше.</div>`; console.error(e); }
  const SRC = { UA: 'АТ «Оператор ринку»', HU: 'HUPX', RO: 'OPCOM', RS: 'SEEPEX', PL: 'TGE', SK: 'OKTE', DE: 'EPEX SPOT' };
  const src = zs => 'Факт цін: ' + zs.filter(z => SRC[z]).map(z => SRC[z] + ' (' + NAME[z] + ')').join(', ') + '.';
  return { src, NAME, COL, esc, fmt, pct, sgn, dLong, dWd, dShort, addDays, todayKyiv, kyivH, sum, imax, imin, shell, load, bars, panel, seg, dateCtl, err, niceMax };
})();
