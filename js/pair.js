// שניים ביחד: שני אורות צבעוניים, שתי צלליות, תמונה שלישית.
{
  const { $, esc, mmss, la, film } = MIN;
  const stage = $('#stage'), range = $('#gap'), lamps = [$('#lamp-a'), $('#lamp-b')];
  let n = 0, raf = 0, met = false;

  // המרחק בין המרכזים: 0 = חופפים, 1 = משיקים. 100 בסרגל = 1.02
  const setGap = v => {
    v = Math.max(0, Math.min(100, v));
    range.value = v;
    stage.style.setProperty('--gap', v / 98);
    const now = v < 4;
    if (now !== met) {
      met = now;
      stage.classList.toggle('met', met);
      $('#gap-label').textContent = met ? 'התמונה השלישית' : 'גררו את האורות זה אל זה';
      if (met) MIN.say('שתי הצלליות התחברו לתמונה אחת');
    }
  };
  const glide = (to, ms = 800, from = +range.value) => {
    cancelAnimationFrame(raf);
    if (MIN.calm.matches) return setGap(to);
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; setGap(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };

  const draw = () => {
    const p = MIN_ISSUE.pairs[n], next = MIN_ISSUE.pairs[(n + 1) % MIN_ISSUE.pairs.length], films = p.films.map(film);
    const sum = films.reduce((s, f) => s + f.seconds, 0);
    lamps.forEach((el, i) => { el.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true"><circle class="light" cx="200" cy="200" r="200"/>${MIN_DRAWINGS[films[i].id]}</svg>`; });
    ['a', 'b'].forEach((k, i) => { $('#cap-' + k).innerHTML = `${la(films[i].title)}<span><bdi>${mmss(films[i].seconds)}</bdi></span>`; });
    $('#pair-title').textContent = p.title;
    $('#pair-note').textContent = p.note;
    $('#pair-play').innerHTML = `להקרין את שניהם, <bdi>${mmss(sum)}</bdi>`;
    $('#pair-next').textContent = 'צמד אחר: ' + next.title;
    $('#pair-films').innerHTML = films.map((f, i) => `<article class="${'ab'[i]}"><h2 dir="ltr">${la(f.title)}</h2>
      <p class="by"><bdi>${esc(f.directors.join(', '))}</bdi>, ${f.year}</p><p>${esc(f.note)}</p>
      <button type="button" class="btn line" data-film="${f.id}">רק את זה, <bdi>${mmss(f.seconds)}</bdi></button></article>`).join('');
  };

  range.addEventListener('input', () => { cancelAnimationFrame(raf); setGap(+range.value); });
  range.addEventListener('change', () => { if (range.value < 12) glide(0, 260); });
  lamps.forEach((el, i) => {
    let x0, g0, moved;
    el.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); x0 = e.clientX; g0 = +range.value; moved = false; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (x0 == null) return;
      const d = (e.clientX - x0) * (i ? -1 : 1);          // האור הראשון מימין, השני משמאל
      if (Math.abs(d) > 4) moved = true;
      setGap(g0 + d * 2 / el.offsetWidth * 98);
    });
    const up = () => { if (x0 == null) return; x0 = null; if (!moved) glide(met ? 62 : 0); else if (range.value < 12) glide(0, 260); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  $('#pair-play').onclick = () => MIN.screen(MIN_ISSUE.pairs[n].films);
  $('#pair-next').onclick = () => { n = (n + 1) % MIN_ISSUE.pairs.length; draw(); glide(62, 900, 100); MIN.say(MIN_ISSUE.pairs[n].title); };
  $('#pair-films').onclick = e => { const b = e.target.closest('[data-film]'); if (b) MIN.screen([b.dataset.film]); };

  draw(); setGap(62);
  MIN.views.pair = { show: () => glide(62, 1100, 100) };
}
