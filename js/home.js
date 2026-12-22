// עמוד הערב: השאלה, השעון שסופר, הנחיתה בכריכה והתוכנייה.
{
  const { $, esc, mmss, la } = MIN, root = document.documentElement, { films, cover } = MIN_ISSUE;
  const TOTAL = films.reduce((s, f) => s + f.seconds, 0), MINUTES = Math.ceil(TOTAL / 60);
  const starts = films.map((_, i) => films.slice(0, i).reduce((s, f) => s + f.seconds, 0));
  const opening = $('#opening'), ask = $('#ask'), mast = $('#mast'), sun = $('#sun'), art = $('#art'), dial = $('#dial'), box = $('#dialbox');

  // ---- תוכן ----
  $('#mast [data-min]').textContent = MINUTES;
  $('#eve-title').textContent = MIN_ISSUE.title;
  $('#eve-en').textContent = MIN_ISSUE.originalTitle;
  $('#eve-intro').textContent = MIN_ISSUE.introduction;
  $('#seq').textContent = MIN_ISSUE.sequenceNote;
  Object.assign($('#cover'), { src: cover.src, alt: cover.alt, width: cover.width, height: cover.height });
  $('#strip').innerHTML = films.map((f, i) => `<button type="button" data-i="${i}" style="flex:${f.seconds} 1 0;background:var(--f${i + 1});color:var(--f${i + 1}t)" aria-label="${esc(f.title)}, ${mmss(f.seconds)}"><span>${f.seconds > 340 ? mmss(f.seconds) : ''}</span></button>`).join('');
  $('#films').innerHTML = films.map((f, i) => `<li id="film-${f.id}" style="--bg:var(--f${i + 1});--alt:var(--f${i + 1}b);--ink:var(--f${i + 1}t);--len:${f.seconds / TOTAL}">
    <div class="ft"><h3 dir="ltr">${la(f.title)}</h3><p class="by"><bdi>${esc(f.directors.join(', '))}</bdi>, ${f.year}</p><p class="note">${esc(f.note)}</p>
      <div class="fm"><bdi class="du">${mmss(f.seconds)}</bdi><button type="button" class="btn line" data-from="${i}">${i ? `להתחיל מדקה <bdi>${Math.floor(starts[i] / 60)}</bdi>` : 'להתחיל מכאן'}</button></div></div>
    <svg class="ill" viewBox="0 0 400 400" aria-hidden="true"><circle class="disc" cx="200" cy="200" r="200"/>${MIN_DRAWINGS[f.id] || ''}</svg></li>`).join('');
  const clock = () => {
    const d = new Date(Date.now() + TOTAL * 1000 + 59e3);
    $('#ends').innerHTML = `מתחילים עכשיו, מסיימים ב־<bdi>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</bdi>`;
  };
  clock(); setInterval(clock, 15e3);

  const go = el => el.scrollIntoView({ behavior: MIN.calm.matches ? 'auto' : 'smooth', block: 'start' });
  const all = films.map(f => f.id);
  $('#yes').onclick = () => MIN.screen(all);
  $('#to-prog').onclick = e => { e.preventDefault(); go($('#prog')); };
  $('#strip').onclick = e => { const b = e.target.closest('button'); if (b) go($('#films').children[b.dataset.i]); };
  $('#films').onclick = e => { const b = e.target.closest('[data-from]'); if (b) MIN.screen(all, +b.dataset.from); };

  // ---- השעון ----
  // הערב ארוך מסיבוב אחד, ולכן הטבעת היא ספירלה שנפתחת החוצה.
  const BAND = 58, rad = t => 118 + t * (BAND + 6) / 60;
  const pt = (t, r) => { const a = (t * 6 - 90) * Math.PI / 180; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; };
  const arc = (a, b) => { const n = Math.max(2, Math.ceil((b - a) * 1.5)), ts = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); return 'M' + ts.map(t => pt(t, rad(t) + BAND)).join('L') + 'L' + ts.reverse().map(t => pt(t, rad(t))).join('L') + 'Z'; };
  dial.innerHTML = `<g class="ticks">${Array.from({ length: 60 }, (_, i) => `<path d="M${pt(i, i % 5 ? 264 : 256)}L${pt(i, 271)}"/>`).join('')}</g>
    <g class="nums">${Array.from({ length: 12 }, (_, i) => { const [x, y] = pt(i * 5, 287).split(' '); return `<text x="${x}" y="${+y + 6}">${i * 5 || 60}</text>`; }).join('')}</g>
    ${films.map((_, i) => `<path class="arc" style="fill:var(--f${i + 1})"/>`).join('')}<path class="hand"/>`;
  const arcs = dial.querySelectorAll('.arc'), hand = $('.hand', dial);
  let shown = -1;
  const tick = sec => {
    const now = films.findLastIndex((_, i) => starts[i] <= sec);
    arcs.forEach((el, i) => { const end = Math.min(sec, starts[i] + films[i].seconds); el.setAttribute('d', end > starts[i] ? arc(starts[i] / 60, end / 60) : ''); });
    hand.setAttribute('d', `M${pt(sec / 60, 96)}L${pt(sec / 60, 271)}`);
    $('#count').textContent = Math.ceil(sec / 60);
    if (now !== shown) { shown = now; $('#hub').textContent = films[now].title; }
  };

  // ---- הפתיחה ----
  let run = 0, anims = [];
  const move = (el, frames, o) => { const a = el.animate(frames, { fill: 'both', easing: 'cubic-bezier(.7,0,.2,1)', ...o }); anims.push(a); return a.finished; };
  const finish = () => {
    run++; root.classList.remove('counting', 'landing'); opening.hidden = true;
    anims.forEach(a => a.cancel()); anims = [];
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  MIN.open = async () => {
    finish();
    if (MIN.calm.matches) return;
    const me = ++run, alive = () => me === run;
    scrollTo({ top: 0, behavior: 'instant' });
    opening.hidden = false; root.classList.add('counting'); tick(0);
    try {
      await Promise.all([document.fonts.ready, $('#cover').decode()]).catch(() => {});
      if (!alive()) return;
      move(ask, { opacity: [0, 1], transform: ['translateY(18px)', 'none'] }, { duration: 500, easing: 'ease-out' });
      await move(box, { opacity: [0, 1], transform: ['scale(.94)', 'none'] }, { duration: 600, easing: 'ease-out' });

      // 1. סופרים את הערב
      const ms = (parseFloat(getComputedStyle(root).getPropertyValue('--count')) || 3.8) * 1000;
      await new Promise(done => {
        const t0 = performance.now();
        const step = t => { if (!alive()) return done(); const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; tick(e * TOTAL); k < 1 ? requestAnimationFrame(step) : done(); };
        requestAnimationFrame(step);
      });
      if (!alive()) return;
      await wait(420); if (!alive()) return;

      // 2. השעון נבלע בנקודה אחת
      const b = box.getBoundingClientRect(), R = b.width * .41;
      Object.assign(sun.style, { left: b.left + b.width / 2 - R + 'px', top: b.top + b.height / 2 - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
      move($('.ticks', dial), { opacity: [1, 0], transform: ['none', 'scale(1.16)'] }, { duration: 420 });
      move($('.nums', dial), { opacity: [1, 0], transform: ['none', 'scale(1.2)'] }, { duration: 420 });
      move(hand, { opacity: [1, 0] }, { duration: 160 });
      await move(sun, { transform: ['scale(0)', 'scale(1.06)', 'scale(1)'], offset: [0, .75, 1] }, { duration: 620 });
      if (!alive()) return;
      box.style.visibility = 'hidden';

      // 3. הנקודה נוחתת בשמש של הכריכה, והשאלה עולה לראש העמוד
      const a = art.getBoundingClientRect(), k = a.width / cover.width, S = cover.sun, x = S.x * k, y = S.y * k, r = S.r * k;
      const m0 = $('.mark', ask).getBoundingClientRect(), m1 = $('.mark', mast).getBoundingClientRect(), q = ask.getBoundingClientRect(), s = m1.width / m0.width;
      ask.style.transformOrigin = `${m0.left - q.left}px ${m0.top - q.top}px`;
      const oneLine = q.height < m0.height * 1.7;
      if (!oneLine) for (const el of ask.querySelectorAll('span,b')) move(el, { opacity: [1, 0] }, { duration: 260 });
      move(ask, { transform: ['none', `translate(${m1.left - m0.left}px,${m1.top - m0.top}px) scale(${s})`] }, { duration: 820 });
      await move(sun, { transform: ['none', `translate(${a.left + x - b.left - b.width / 2}px,${a.top + y - b.top - b.height / 2}px) scale(${r / R})`] }, { duration: 820 });
      if (!alive()) return;

      // 4. הכריכה נפתחת מתוך הנקודה
      const far = Math.hypot(Math.max(x, a.width - x), Math.max(y, a.height - y));
      root.classList.add('landing');
      move(sun, { opacity: [1, 0] }, { duration: 260, delay: 60 });
      document.querySelectorAll('#eve-title,.evetext>*').forEach((el, i) => move(el, { opacity: [0, 1], transform: ['translateY(26px)', 'none'] }, { duration: 620, delay: 260 + i * 90, easing: 'cubic-bezier(.2,.7,.2,1)' }));
      await move(art, { clipPath: [`circle(${r}px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 1050, easing: 'cubic-bezier(.6,0,.15,1)' });
      await wait(200);
    } catch (e) { if (e.name !== 'AbortError') console.error(e); }
    box.style.visibility = '';
    if (alive()) finish();
  };
  opening.addEventListener('click', () => { finish(); box.style.visibility = ''; });
  addEventListener('keydown', e => { if (!opening.hidden && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish(); box.style.visibility = ''; } });
  addEventListener('resize', () => { if (root.classList.contains('landing')) finish(); });
  mast.onclick = e => { if (root.dataset.view === 'home') { e.preventDefault(); MIN.open(); } };

  let first = true;
  MIN.views.home = { show: want => {
    if (root.classList.contains('small')) MIN.views.archive.show();
    if (want === 'programme') $('#prog').scrollIntoView();
    else if (first) MIN.open();
    first = false;
  } };
}
