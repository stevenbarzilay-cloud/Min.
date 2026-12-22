// Studio: עורך את המשתנים של tokens.css בזמן אמת ומעתיק אותם ל־my-edits.css.
{
  const { $ } = MIN, root = document.documentElement, box = $('#studio'), opener = $('#studio-open');
  const TYPE = [['--title-font', 'גופן כותרת', 'font'], ['--title-weight', 'משקל', 300, 900, 50, ''], ['--title-scale', 'גודל כותרת', .6, 1.5, .02, ''], ['--title-track', 'ריווח אותיות', -.08, .06, .005, 'em']];
  const KNOBS = {
    home: [['--ground', 'רקע'], ['--ink', 'שחור'], ['--dot', 'הנקודה'], ['--count', 'שניות ספירה', 1, 9, .2, ''], ...MIN_ISSUE.films.flatMap((f, i) => [[`--f${i + 1}`, f.title], [`--f${i + 1}b`, 'העיגול שלו']])],
    archive: [['--ground', 'רקע'], ['--ink', 'טקסט ומדף'], ['--spine', 'עובי שדרה', .6, 2, .05, ''], ['--spine-gap', 'רווח בין שדרות', 0, 16, 1, 'px'], ['--sleeve-radius', 'פינות', 0, 20, 1, 'px']],
  };
  const FONTS = ['Frank Ruhl Libre', 'Karantina', 'Suez One', 'Heebo'];
  const saved = MIN.load('style') || {}, view = () => root.dataset.view;
  const mine = () => saved[view()] ||= {};
  const value = k => getComputedStyle(root).getPropertyValue(k).trim();
  const hex = v => /^#[\da-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map(c => c + c).join('') : v;
  let applied = [];

  const apply = () => { applied.forEach(k => root.style.removeProperty(k)); applied = Object.keys(mine()); applied.forEach(k => root.style.setProperty(k, mine()[k])); };
  const css = () => { const m = Object.entries(mine()); return m.length ? `:root[data-view=${view()}]{\n${m.map(([k, v]) => `  ${k}:${v};`).join('\n')}\n}` : '/* עוד לא שינית כלום בדמו הזה */'; };
  const draw = () => {
    box.innerHTML = `<header><h2>Studio</h2><button type="button" data-act="close" aria-label="לסגור">×</button></header><div class="ctl"><label for="st-eve">ערבים על המדף</label><input type="range" id="st-eve" min="1" max="53" value="${MIN.evenings()}"><output>${MIN.evenings()}</output></div>${view() === 'home' ? '<button type="button" class="btn line" data-act="replay">לנגן את הפתיחה</button>' : ''}` +
      [...KNOBS[view()], ...TYPE].map(([k, name, a, b, s, u]) => {
        const v = value(k), id = 'st' + k;
        if (a === 'font') return `<div class="ctl"><label for="${id}">${name}</label><select id="${id}" data-k="${k}">${FONTS.map(f => `<option${v.includes(f) ? ' selected' : ''}>${f}</option>`).join('')}</select></div>`;
        if (a === undefined) return `<div class="ctl"><label for="${id}"><bdi>${name}</bdi></label><input type="color" id="${id}" data-k="${k}" value="${hex(v)}"></div>`;
        return `<div class="ctl"><label for="${id}">${name}</label><input type="range" id="${id}" data-k="${k}" data-u="${u}" min="${a}" max="${b}" step="${s}" value="${parseFloat(v)}"><output>${parseFloat(v)}</output></div>`;
      }).join('') + `<div class="acts"><button type="button" class="btn full" data-act="copy">להעתיק CSS</button><button type="button" class="btn line" data-act="reset">לאפס</button></div><pre></pre>`;
    $('pre', box).textContent = css();
  };
  const toggle = on => { box.hidden = !on; root.classList.toggle('studio', on); opener.setAttribute('aria-expanded', on); if (on) { draw(); $('button', box).focus(); } else opener.focus(); dispatchEvent(new Event('min:style')); };

  box.addEventListener('input', e => {
    if (e.target.id === 'st-eve') { MIN.evenings(+e.target.value); e.target.nextElementSibling.textContent = e.target.value; return; }
    const { k, u } = e.target.dataset; if (!k) return;
    mine()[k] = e.target.tagName === 'SELECT' ? `"${e.target.value}"` : e.target.value + (u || '');
    const o = e.target.parentNode.querySelector('output'); if (o) o.textContent = e.target.value;
    apply(); MIN.save('style', saved); $('pre', box).textContent = css(); dispatchEvent(new Event('min:style'));
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'close') toggle(false);
    if (b.dataset.act === 'replay') MIN.open();
    if (b.dataset.act === 'copy') MIN.copy(css(), b);
    if (b.dataset.act === 'reset') { delete saved[view()]; apply(); MIN.save('style', saved); draw(); dispatchEvent(new Event('min:style')); }
  });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  opener.onclick = () => toggle(box.hidden);
  addEventListener('min:view', () => { apply(); if (!box.hidden) draw(); dispatchEvent(new Event('min:style')); });

  MIN.copy = async (text, b) => {
    const was = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = 'הועתק'; } catch { b.textContent = 'סמנו והעתיקו מלמטה'; }
    setTimeout(() => { b.textContent = was; }, 1800);
  };
}
