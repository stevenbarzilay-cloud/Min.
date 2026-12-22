// לפי השעון: שתי נקודות על שעון אמיתי, מתי מתיישבים ומתי צריך לקום.
{
  const { $, esc, mmss, la, film } = MIN, films = MIN_ISSUE.films, dial = $('#dial');
  const ALL = Math.ceil(films.reduce((s, f) => s + f.seconds, 0) / 60), MINWIN = 2;
  const d = new Date();
  let start = d.getHours() * 60 + d.getMinutes(), win = 22, pick = 0, drag = null, lit = null;

  const hhmm = m => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const color = f => `var(--f${films.indexOf(f) + 1})`;
  const total = l => l.reduce((s, f) => s + f.seconds, 0);

  // כל ההרכבים שנכנסים בחלון, מהמלא ביותר לריק ביותר. סדר הגיליון נשמר.
  const mixes = w => Array.from({ length: 2 ** films.length - 1 }, (_, i) => films.filter((f, k) => (i + 1) >> k & 1))
    .filter(l => total(l) <= w * 60).sort((a, b) => total(b) - total(a));

  // הערב ארוך מסיבוב שלם, ולכן הטבעת היא ספירלה: דקה מספר 60 עוברת מחוץ לדקה הראשונה.
  const band = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--band')) || 62;
  const ang = t => ((start + t) * 6 - 90) * Math.PI / 180;
  const rad = t => 245 - 2 * band() - 5 + (t - 4) * (band() + 5) / 60;
  const at = (t, r) => [Math.cos(ang(t)) * r, Math.sin(ang(t)) * r].map(n => n.toFixed(2)).join(' ');
  const arc = (a, b) => {
    const n = Math.max(2, Math.ceil((b - a) * 2)), ts = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
    return 'M' + ts.map(t => at(t, rad(t) + band())).join('L') + 'L' + ts.reverse().map(t => at(t, rad(t))).join('L') + 'Z';
  };
  const mid = t => rad(t) + band() / 2;
  const thread = (a, b) => 'M' + Array.from({ length: 80 }, (_, i) => at(a + (b - a) * i / 79, mid(a + (b - a) * i / 79))).join('L');

  const draw = () => {
    const list = mixes(win), mix = list[pick % (list.length || 1)] || [], sum = total(mix), left = win * 60 - sum;
    let t = 0; const begin = {};
    const arcs = mix.map(f => { const a = t; t += f.seconds / 60; begin[f.id] = a; return `<path class="arc" data-f="${f.id}" d="${arc(a, t)}" style="fill:${color(f)}"><title>${esc(f.title)}</title></path>`; }).join('');
    const ticks = Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30, r = i % 5 ? 262 : 255; return `<path d="M${Math.sin(a) * r} ${-Math.cos(a) * r}L${Math.sin(a) * 268} ${-Math.cos(a) * 268}"/>`; }).join('');
    const nums = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<text x="${Math.sin(a) * 284}" y="${-Math.cos(a) * 284 + 6}">${String(i * 5).padStart(2, '0')}</text>`; }).join('');
    const knob = (id, t, label, now, text) => { const [x, y] = at(t, mid(t)).split(' '); return `<g class="knob ${id}" id="k-${id}" tabindex="0" role="slider" aria-label="${label}" aria-valuemin="${id === 'end' ? MINWIN : 0}" aria-valuemax="${id === 'end' ? ALL : 1439}" aria-valuenow="${now}" aria-valuetext="${text}" transform="translate(${x} ${y})"><circle class="hit" r="38"/><circle class="pt" r="17"/></g>`; };
    const focus = document.activeElement?.id;
    dial.innerHTML = `<g class="ticks">${ticks}</g><g class="nums">${nums}</g><path class="thread" d="${thread(0, win)}"/>
      <path class="hand" d="M${at(0, mid(0))}L${at(0, 252)}M${at(win, mid(win))}L${at(win, 252)}"/>${arcs}
      ${knob('start', 0, 'מתי מתיישבים', start, hhmm(start))}${knob('end', win, 'מתי צריך לקום', win, win + ' דקות, עד ' + hhmm(start + win))}`;
    if (/^k-/.test(focus)) $('#' + focus)?.focus({ preventScroll: true });

    $('#win-n').textContent = win;
    $('#clock-line').innerHTML = mix.length
      ? `מתיישבים ב־<bdi>${hhmm(start)}</bdi>, הסרט האחרון נגמר ב־<bdi>${hhmm(start + Math.ceil(sum / 60))}</bdi>. ${left < 60 ? 'בדיוק נכנס.' : `נשארות <bdi>${mmss(left)}</bdi> לקפה.`}`
      : 'הסרט הקצר ביותר בגיליון נמשך 01:41.';
    $('#clock-play').innerHTML = mix.length === 1 ? `להקרין סרט אחד, <bdi>${mmss(sum)}</bdi>` : `להקרין ${mix.length} סרטים, <bdi>${mmss(sum)}</bdi>`;
    $('#clock-play').dataset.ids = mix.map(f => f.id).join();
    $('#clock-other').disabled = list.length < 2;
    $('#presets').innerHTML = [10, 20, 40, ALL].map(w => `<button type="button" data-w="${w}" aria-pressed="${w === win}">${w === ALL ? 'כל הערב' : w + ' דק׳'}</button>`).join('');
    hub(mix, sum, begin);

    $('#order').innerHTML = films.map(f => {
      const inn = f.id in begin, fits = f.seconds <= win * 60;
      const state = inn ? `<b>מתחיל ב־<bdi>${hhmm(start + begin[f.id])}</bdi></b>` : fits ? 'נכנס בזמן הזה לבד' : `ארוך מ־${win} דקות`;
      return `<li data-f="${f.id}" class="${inn ? 'in' : fits ? 'fits' : 'long'}"><i style="width:${f.seconds / films.at(-1).seconds * 100}%;background:${color(f)}"></i>
        <div class="nm"><h2 dir="ltr">${la(f.title)}</h2><p><bdi>${esc(f.directors.join(', '))}</bdi>, ${f.year}</p></div>
        <p class="nt">${esc(f.note)}</p><div class="st"><bdi class="du">${mmss(f.seconds)}</bdi><span>${state}</span></div>
        <button type="button" class="btn line" aria-label="להקרין את ${esc(f.title)}">להקרין</button></li>`;
    }).join('');
  };
  const hub = (mix, sum, begin) => {
    const f = lit && lit in begin && film(lit);
    $('#hub').innerHTML = f ? `${la(f.title)}<span><bdi>${hhmm(start + begin[f.id])}</bdi> למשך <bdi>${mmss(f.seconds)}</bdi></span>`
      : `<b><bdi>${hhmm(start)}</bdi></b><span>עד <bdi>${hhmm(start + win)}</bdi></span>`;
  };
  const setWin = w => { w = Math.max(MINWIN, Math.min(ALL, Math.round(w))); if (w !== win) { win = w; pick = 0; lit = null; draw(); } };
  const setStart = s => { s = ((Math.round(s) % 1440) + 1440) % 1440; if (s !== start) { start = s; draw(); } };

  const minuteAt = e => { const b = dial.getBoundingClientRect(); return (Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 30 / Math.PI + 60) % 60; };
  dial.addEventListener('pointerdown', e => {
    const k = e.target.closest('.knob');
    if (k) { drag = k.id.slice(2); dial.setPointerCapture(e.pointerId); k.focus({ preventScroll: true }); e.preventDefault(); return; }
    const a = e.target.closest('.arc'); if (a) { lit = lit === a.dataset.f ? null : a.dataset.f; draw(); }
  });
  dial.addEventListener('pointermove', e => {
    if (!drag) return;
    const base = drag === 'end' ? start + win : start;
    let step = minuteAt(e) - base % 60; step -= Math.round(step / 60) * 60;    // תמיד הדרך הקצרה סביב השעון
    drag === 'end' ? setWin(win + step) : setStart(start + step);
  });
  for (const x of ['pointerup', 'pointercancel']) dial.addEventListener(x, () => { drag = null; });
  dial.addEventListener('keydown', e => {
    const k = e.target.closest('.knob'), s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (k && s) { e.preventDefault(); k.id === 'k-end' ? setWin(win + s) : setStart(start + s); }
  });
  $('#presets').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { const w = b.dataset.w; setWin(+w); $(`#presets [data-w="${w}"]`).focus(); } };
  $('#clock-play').onclick = e => { const ids = e.currentTarget.dataset.ids; if (ids) MIN.screen(ids.split(',')); };
  $('#clock-other').onclick = () => { pick++; lit = null; draw(); };
  $('#order').onclick = e => { const li = e.target.closest('button') && e.target.closest('li'); if (li) MIN.screen([li.dataset.f]); };
  addEventListener('min:style', () => document.documentElement.dataset.view === 'clock' && draw());
  MIN.views.clock = { show: draw };
}
