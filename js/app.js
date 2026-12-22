// עזרים משותפים, ניווט וחדר ההקרנה.
const MIN = window.MIN = {
  $: (s, r = document) => r.querySelector(s),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  mmss: s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`,
  film: id => MIN_ISSUE.films.find(f => f.id === id),
  la: t => `<bdi class="la" lang="en" dir="ltr">${MIN.esc(t)}</bdi>`,
  calm: matchMedia('(prefers-reduced-motion:reduce)'),
  views: {},
  say: t => { MIN.$('#live').textContent = t; },
  load: k => { try { return JSON.parse(localStorage.getItem('min3.' + k)); } catch { return null; } },
  save: (k, v) => { try { localStorage.setItem('min3.' + k, JSON.stringify(v)); } catch {} },
};

MIN.route = () => {
  const want = location.hash.slice(1), root = document.documentElement;
  const view = want === 'archive' && !root.classList.contains('small') ? 'archive' : want === 'main' ? root.dataset.view : 'home';
  document.documentElement.dataset.view = view;
  document.querySelectorAll('.top nav a').forEach(a => a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  MIN.views[view].show(want);
  dispatchEvent(new Event('min:view'));
};
addEventListener('hashchange', () => { MIN.route(); if (location.hash === '#archive') scrollTo(0, 0); });

{ // חדר ההקרנה
  const { $, esc, mmss, la } = MIN, room = $('#room');
  let queue = [], at = 0, from = null, timer = 0;

  const stop = () => { clearTimeout(timer); room.querySelector('iframe')?.remove(); };
  const draw = () => {
    stop();
    const f = queue[at], url = 'https://www.youtube.com/watch?v=' + f.youtube;
    room.innerHTML = `<div class="roomgrid">
      <div class="roomhead"><span>${at + 1} מתוך ${queue.length}, סך הכול <bdi>${mmss(queue.reduce((n, x) => n + x.seconds, 0))}</bdi></span>
        <button type="button" class="btn line" data-do="close">לצאת מהאולם</button></div>
      <div class="roomfilm">
        <div class="screen"><div><p>הסרט נפתח בנגן של YouTube, מהערוץ הרשמי שלו.</p><div class="acts">
          <button type="button" class="btn full" data-do="play">להפעיל כאן</button>
          <a class="btn line" href="${url}" target="_blank" rel="noopener">לפתוח ב־YouTube</a></div></div></div>
        <h2 id="room-title" dir="ltr">${la(f.title)}</h2>
        <p class="by"><bdi>${esc(f.directors.join(', '))}</bdi>, ${f.year}, <bdi>${mmss(f.seconds)}</bdi></p>
        <p class="note">${esc(f.note)}</p>
        <div class="acts"><button type="button" class="btn line" data-do="prev" ${at ? '' : 'disabled'}>הקודם</button>
          <button type="button" class="btn line" data-do="next" ${at < queue.length - 1 ? '' : 'disabled'}>הבא</button>
          <a class="btn line" href="${url}" target="_blank" rel="noopener">קישור ישיר</a></div>
      </div>
      <ol class="queue">${queue.map((x, i) => `<li ${i === at ? 'aria-current="true"' : ''}><button type="button" data-i="${i}">${la(x.title)}<bdi>${mmss(x.seconds)}</bdi></button></li>`).join('')}</ol>
    </div>`;
  };
  const leader = () => {
    const box = document.createElement('div');
    box.className = 'leader';
    box.innerHTML = `<div>${$('.top .mark').outerHTML}</div><button type="button" class="btn line" data-do="skip">לדלג</button>`;
    room.append(box);
    $('button', box).focus();
    timer = setTimeout(skip, 2300);
  };
  const skip = () => { clearTimeout(timer); room.querySelector('.leader')?.remove(); $('[data-do=play]', room)?.focus(); };

  MIN.screen = (ids, start = 0) => {
    from = document.activeElement; queue = ids.map(MIN.film); at = start;
    room.showModal(); draw();
    MIN.calm.matches ? skip() : leader();
  };
  const go = i => { at = i; draw(); $(`.queue [data-i="${i}"]`, room).focus(); };
  room.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) return go(+b.dataset.i);
    ({ close: () => room.close(), skip, prev: () => go(at - 1), next: () => go(at + 1), play: () => {
      const f = queue[at], frame = document.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${f.youtube}?autoplay=1&rel=0`;
      frame.title = f.title; frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
      $('.screen', room).append(frame); frame.focus();
    } })[b.dataset.do]?.();
  });
  // כשהאתר המארח חוסם נגנים חיצוניים, נשארים עם הקישור הישיר.
  document.addEventListener('securitypolicyviolation', e => {
    if (!/frame|child/.test(e.effectiveDirective) || !room.open) return;
    room.querySelector('iframe')?.remove();
    const p = $('.screen p', room); if (p) p.textContent = 'התצוגה הזאת חוסמת נגנים חיצוניים. הסרט זמין בקישור הישיר.';
    $('[data-do=play]', room)?.remove(); $('.screen a', room)?.focus();
  });
  room.addEventListener('close', () => { stop(); room.innerHTML = ''; from?.focus?.(); });
}
