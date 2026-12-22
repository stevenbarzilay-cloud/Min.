// המדף: שדרות, כריכות משתי נקודות, ועורך כריכה.
{
  const { $, esc, la, mmss } = MIN, shelf = $('#rack'), desk = $('#dotdesk');
  const edits = MIN.load('covers') || {};
  const HE = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  const day = s => { const [y, m, d] = s.split('-').map(Number); return `${d} ב${HE[m - 1]} ${y}`; };
  const FROM = 8;   // מכמה ערבים המדף הופך לעמוד ארכיון נפרד
  const every = [
    { key: 'issue', title: MIN_ISSUE.originalTitle, he: MIN_ISSUE.title, theme: MIN_ISSUE.introduction, accent: MIN_ISSUE.color, deep: MIN_ISSUE.cover.sun.color, img: MIN_ISSUE.cover.src, imgPos: '14% 50%',
      films: MIN_ISSUE.films.map(f => ({ title: f.title, director: f.directors.join(', '), year: f.year, len: mmss(f.seconds) })) },
    ...MIN_MONTHS.flatMap(m => m.nights.map(n => ({ key: n.date, month: m.id, title: n.title, he: m.title, theme: n.theme, accent: m.accent, deep: MIN_DEEP[m.id],
      films: n.films.map(f => ({ ...f, len: f.minutes ? f.minutes + '′' : '' })),
      ...(n.date === '2026-12-21' ? { img: 'assets/motion-study.webp', imgPos: '66% 50%' } : {}) }))),
  ];
  // כמה ערבים כבר על המדף. באתר חי זה פשוט אורך הרשימה; כאן אפשר לשנות ב־Studio כדי לראות איך הוא גדל.
  let nights = every.slice(0, MIN.load('evenings') || 1);
  let open = nights.length - 1, flipped = false, editing = false;

  const cover = n => edits[n.key] || MIN_COVERS[n.key];
  const paint = (c, n) => ({ ink: '#15140f', paper: '#ffffff', deep: n.deep, accent: n.accent })[c] || n.deep;
  const dot = (o, n, id) => {
    const col = paint(o.c, n), k = o.k || 'solid';
    const one = i => {
      const x = o.x + (o.dx || 0) * i, y = o.y + (o.dy || 0) * i, r = Math.max(.5, o.r + (o.dr || 0) * i);
      if (k === 'ring') { const w = Math.min(o.w || 5, r); return `<circle cx="${x}" cy="${y}" r="${r - w / 2}" fill="none" stroke="${col}" stroke-width="${w}"/>`; }
      if (k === 'half') return `<path transform="translate(${x} ${y}) rotate(${o.a || 0})" d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="${col}"/>`;
      if (k === 'lines') { const s = r / 5.5; return `<clipPath id="${id}-${i}"><circle r="${r}"/></clipPath><g transform="translate(${x} ${y}) rotate(${o.a || 0})"><path clip-path="url(#${id}-${i})" d="${Array.from({ length: 6 }, (_, j) => `M${-r} ${-r + s * (2 * j + .5)}h${2 * r}v${s}h${-2 * r}z`).join('')}" fill="${col}"/></g>`; }
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
    };
    return `<g data-dot="${id.slice(-1)}"${o.m ? ' style="mix-blend-mode:multiply"' : ''}>${Array.from({ length: o.n || 1 }, (_, i) => one(i)).join('')}</g>`;
  };
  const art = n => { const [, a, b] = cover(n); return dot(a, n, 'd0') + dot(b, n, 'd1'); };
  const face = n => {
    if (n.img) return `<div class="front pic" style="background:${n.accent}"><img src="${n.img}" alt="" style="object-position:${n.imgPos}"><h2 dir="ltr">${la(n.title)}</h2></div>`;
    const [at, , , bg] = cover(n), dark = bg === 'ink';
    return `<div class="front ${at}" style="background:${dark ? '#15140f' : n.accent};color:${dark ? '#fff' : '#15140f'}"><svg viewBox="0 0 100 128" aria-hidden="true">${art(n)}</svg><h2 dir="ltr">${la(n.title)}</h2></div>`;
  };
  const back = n => `<div class="back" style="background:${n.accent}"><p class="th">${esc(n.theme)}</p>
    <ol>${n.films.map(f => `<li><div>${la(f.title)}<span><bdi>${esc(f.director || 'קרדיט חסר')}</bdi>${f.year ? ', ' + esc(f.year) : ''}</span></div><bdi>${f.len}</bdi></li>`).join('')}</ol>
    ${n.key === 'issue' ? '<button type="button" class="btn full" data-do="room">לחדר ההקרנה</button>' : ''}</div>`;

  const mini = n => n.img ? `<i style="background:${n.deep}"></i><i style="background:#15140f"></i>` : cover(n).slice(1, 3).map(o => `<i style="background:${paint(o.c === 'accent' ? 'paper' : o.c, n)}"></i>`).join('');
  const build = () => {
    shelf.innerHTML = nights.map((n, i) => `<div class="sleeve" data-i="${i}" style="--n:${n.films.length};--c:${n.accent}">
      <button type="button" class="spine" tabindex="-1" aria-label="${esc(n.title)}${n.month ? ', ' + day(n.key) : ''}"><span class="minis">${mini(n)}</span><span class="t la" dir="ltr" lang="en">${esc(n.title)}</span><span class="dt">${n.month ? +n.key.slice(8) + '.' + +n.key.slice(5, 7) : '01'}</span></button></div>`).join('');
    $('#months').innerHTML = MIN_MONTHS.filter(m => nights.some(n => n.month === m.id)).map(m => `<button type="button" data-m="${m.id}" style="--c:${m.accent}"><span>${HE[+m.id.slice(5) - 1]}</span><small>${m.id.slice(0, 4)}</small></button>`).join('');
  };
  const wide = matchMedia('(min-width:861px)'), solo = () => nights.length === 1 && wide.matches;   // ערב יחיד מוצג פרוש
  const size = () => {
    shelf.classList.toggle('solo', nights.length === 1); $('#shelf-flip').hidden = solo();
    const c = nights.length, small = c < FROM;
    document.documentElement.classList.toggle('small', small);
    $('#to-archive').hidden = small; $('#months').hidden = small;
    $('#shelf-title').textContent = c === 1 ? 'הראשון על המדף' : `${c} ערבים על המדף`;
    $('#shelf-note').textContent = c === 1 ? 'כל ערב מקבל עטיפה ונשאר כאן אחרי ההקרנה.' : 'שולפים עטיפה, הופכים, וקוראים מה הוקרן.';
    $('#shelf-prev').hidden = $('#shelf-next').hidden = c === 1;
  };
  MIN.evenings = c => {
    if (c === undefined) return nights.length;
    nights = every.slice(0, c); open = c - 1; flipped = false; editing = false; MIN.save('evenings', c);
    drawDesk(); size(); build(); if (document.documentElement.classList.contains('small') && document.documentElement.dataset.view === 'archive') location.hash = 'tonight'; else show(open, { smooth: false });
  };
  const show = (i, { scroll = true, smooth = true } = {}) => {
    i = Math.max(0, Math.min(nights.length - 1, i));
    if (i !== open) flipped = false;
    open = i;
    const n = nights[i];
    shelf.querySelectorAll('.sleeve').forEach((el, k) => { if (k !== i && el.classList.contains('open')) { el.classList.remove('open'); el.querySelector('.card')?.remove(); } });
    const el = shelf.children[i];
    el.querySelector('.card')?.remove();
    el.insertAdjacentHTML('beforeend', `<div class="card${flipped ? ' flip' : ''}">${face(n)}${back(n)}</div>`);
    el.classList.add('open');
    sides();
    $('#now-title').textContent = n.month ? n.title : n.he; $('#now-title').dir = 'auto';
    $('#now-meta').textContent = n.month ? `${day(n.key)}, ${n.films.length} סרטים. ${n.he}` : `ערב 01, ${n.films.length} סרטים`;
    $('#shelf-prev').disabled = !i; $('#shelf-next').disabled = i === nights.length - 1;
    document.querySelectorAll('#months button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === n.month));
    if (editing) n.img ? (editing = false, drawDesk()) : drawDesk();
    $('#shelf-edit').hidden = !!n.img;
    if (scroll) center(smooth);
  };
  const center = smooth => {
    const el = shelf.children[open], to = () => { const a = el.getBoundingClientRect(), b = shelf.getBoundingClientRect(); return a.left + a.width / 2 - b.left - b.width / 2; };
    shelf.scrollBy({ left: to(), behavior: smooth && !MIN.calm.matches ? 'smooth' : 'instant' });
  };
  const sides = () => {
    const c = $('.sleeve.open .card', shelf); if (!c) return;
    c.classList.toggle('flip', flipped);
    $('.front', c).inert = flipped && !solo(); $('.back', c).inert = !flipped && !solo();
    $('#shelf-flip').textContent = flipped ? 'לחזית' : 'להפוך';
  };
  const flip = () => { if (solo()) return; flipped = !flipped; if (flipped && editing) { editing = false; drawDesk(); } sides(); };

  shelf.addEventListener('click', e => {
    if (e.target.closest('[data-do=room]')) return MIN.screen(MIN_ISSUE.films.map(f => f.id));
    const s = e.target.closest('.sleeve'); if (!s) return;
    if (+s.dataset.i !== open) show(+s.dataset.i); else if (!editing) flip();
  });
  shelf.addEventListener('keydown', e => {
    if (e.target !== shelf) return;
    const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (k) { e.preventDefault(); show(open + k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
  });
  $('#shelf-prev').onclick = () => show(open - 1);
  $('#shelf-next').onclick = () => show(open + 1);
  $('#shelf-flip').onclick = flip;
  $('#months').onclick = e => { const b = e.target.closest('button'); if (b) show(nights.findIndex(n => n.month === b.dataset.m)); };

  // עורך הכריכה: גוררים את הנקודות על הכריכה, והשאר בסרגלים.
  let sel = 0;
  const mine = () => { const n = nights[open]; return edits[n.key] ||= structuredClone(MIN_COVERS[n.key]); };
  const repaint = () => {
    const n = nights[open], svg = $('.open .front svg', shelf); if (svg) svg.innerHTML = art(n);
    $('.open .minis', shelf).innerHTML = mini(n); MIN.save('covers', edits); code();
  };
  const code = () => { const p = $('#cover-code'); if (p) p.textContent = `'${nights[open].key}':${JSON.stringify(cover(nights[open]))},`; };
  const drawDesk = () => {
    $('#shelf-edit').setAttribute('aria-pressed', editing); shelf.classList.toggle('editing', editing); desk.hidden = !editing;
    if (!editing) return;
    const o = cover(nights[open])[sel + 1], opt = (v, t, on) => `<option value="${v}"${on ? ' selected' : ''}>${t}</option>`;
    const num = (k, t, a, b, s, v) => `<label>${t}<input type="range" id="dot-${k}" name="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`;
    desk.innerHTML = `<div class="chips">${[0, 1].map(i => `<button type="button" data-sel="${i}" aria-pressed="${i === sel}">נקודה ${i ? 'שנייה' : 'ראשונה'}</button>`).join('')}</div>
      <label>צורה<select name="k" id="dot-k">${[['solid', 'מלאה'], ['ring', 'טבעת'], ['half', 'חצי'], ['lines', 'פסים']].map(([v, t]) => opt(v, t, (o.k || 'solid') === v)).join('')}</select></label>
      <label>צבע<select name="c" id="dot-c">${[['ink', 'שחור'], ['paper', 'לבן'], ['deep', 'הצבע השני'], ['accent', 'צבע הרקע']].map(([v, t]) => opt(v, t, o.c === v)).join('')}</select></label>
      ${num('r', 'גודל', 2, 70, .5, o.r)}${num('a', 'זווית', -180, 180, 5, o.a || 0)}${num('w', 'עובי טבעת', 1, 30, .5, o.w || 5)}${num('n', 'חזרות', 1, 8, 1, o.n || 1)}${num('dx', 'צעד לרוחב', -24, 24, 1, o.dx || 0)}${num('dy', 'צעד לגובה', -24, 24, 1, o.dy || 0)}
      <div class="acts"><button type="button" class="btn full" data-act="copy">להעתיק את הכריכה</button><button type="button" class="btn line" data-act="reset">לחזור למקור</button></div>
      <pre id="cover-code" dir="ltr"></pre>`;
    code();
  };
  $('#shelf-edit').onclick = () => { editing = !editing; if (editing && flipped) { flipped = false; sides(); } drawDesk(); if (editing) shelf.scrollIntoView({ block: 'start', inline: 'nearest', behavior: MIN.calm.matches ? 'auto' : 'smooth' }); };
  desk.addEventListener('submit', e => e.preventDefault());
  desk.addEventListener('input', e => { const o = mine()[sel + 1], v = e.target.value; o[e.target.name] = e.target.type === 'range' ? +v : v; repaint(); });
  desk.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sel) { sel = +b.dataset.sel; drawDesk(); $(`[data-sel="${sel}"]`, desk).focus(); }
    if (b.dataset.act === 'reset') { delete edits[nights[open].key]; repaint(); drawDesk(); }
    if (b.dataset.act === 'copy') MIN.copy($('#cover-code').textContent, b);
  });
  let hold = null;
  shelf.addEventListener('pointerdown', e => {
    if (!editing) return;
    const svg = e.target.closest('.open .front')?.querySelector('svg'); if (!svg) return;
    const g = e.target.closest('[data-dot]');
    const b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * 100, py = (e.clientY - b.top) / b.height * 128, c = mine();
    const i = g ? +g.dataset.dot : Math.hypot(c[1].x - px, c[1].y - py) < Math.hypot(c[2].x - px, c[2].y - py) ? 0 : 1;
    if (i !== sel) { sel = i; drawDesk(); }
    hold = { b, dx: c[i + 1].x - px, dy: c[i + 1].y - py }; shelf.setPointerCapture(e.pointerId); e.preventDefault();
  });
  shelf.addEventListener('pointermove', e => {
    if (!hold) return;
    const o = mine()[sel + 1];
    o.x = Math.round((e.clientX - hold.b.left) / hold.b.width * 100 + hold.dx); o.y = Math.round((e.clientY - hold.b.top) / hold.b.height * 128 + hold.dy);
    repaint();
  });
  for (const x of ['pointerup', 'pointercancel']) shelf.addEventListener(x, () => { hold = null; });

  size(); build();
  wide.addEventListener('change', () => { size(); sides(); center(false); });
  MIN.sheet = () => nights.map(face).join('');
  MIN.views.archive = { show: () => { show(open, { smooth: false }); requestAnimationFrame(() => center(false)); } };
  addEventListener('min:style', () => center(false));
}
