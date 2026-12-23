import { num, norm, monthly } from './shared.js';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// اللافتات والعدادات ظاهرة من الأصل، والحركة إضافة بتشتغل أول ما نوصلها
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }));
document.querySelectorAll('.signs li,.dial').forEach(e => seen.observe(e));

// السكوتر بيدخل سايق لقدام: اللي باصص يمين بيدخل من الشمال والعكس
const bay = document.querySelector('.bay'), EASE = 'cubic-bezier(.16,.8,.24,1)';
const enter = face => {
  if (calm) return;
  const far = (bay.offsetWidth + $('ride').offsetWidth) / 2 * -face;
  $('ride').animate(face ? [{ transform: `translateX(${far}px)` }, { transform: `translateX(${-far * .012}px) rotate(${face * .7}deg)`, offset: .82 }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.92)' }, {}], { duration: 900, easing: EASE });
  $('shade').animate([{ transform: `translateX(${far}px)` }, { transform: 'none', offset: .82 }, {}], { duration: 900, easing: EASE });
};

const plate = (p, w) => {
  const box = $('plate'), n = box.querySelector('.num'), t = num(p), old = [...n.querySelectorAll('b')].map(b => b.style.getPropertyValue('--d')).reverse();
  box.querySelector('.band span').textContent = w; box.querySelector('.sr')?.remove(); n.classList.toggle('ask', !p);
  if (!p) { n.textContent = 'اسأل عنه'; n.removeAttribute('aria-hidden'); return; }
  n.ariaHidden = 'true'; box.insertAdjacentHTML('beforeend', `<span class="sr">${t} جنيه</span>`);
  const real = [...t].filter(c => c !== ','), len = real.length; let i = 0;
  n.innerHTML = [...t].map(c => c === ',' ? '<i>,</i>' : `<b style="--d:${old[len - 1 - i++] ?? 0}">${'0123456789'.replace(/./g, '<span>$&</span>')}</b>`).join('');
  n.offsetWidth; n.querySelectorAll('b').forEach((b, k) => b.style.setProperty('--d', real[k]));
};

if ($('say')) {
  const { list, trips } = JSON.parse($('data').textContent); let on = [], at = 0, turn = 0, off = false;
  const load = s => { const i = new Image(); i.src = `photos/h/${s.img}.webp`; return i.decode().catch(() => {}); };
  const show = async (to, first) => {
    at = (to + on.length) % on.length; const s = on[at], me = ++turn, ride = $('ride');
    $('count').textContent = `${at + 1} من ${on.length}`; $('name').textContent = s.ar; $('line').textContent = off ? 'مفيش طلبك بالظبط في المشوار ده، ودي أقرب حاجة ليه.' : s.line; $('prev').disabled = $('next').disabled = on.length < 2; $('more').href = s.u;
    if (first) return enter(s.face);
    plate(s.p, s.w);
    const face = +bay.dataset.face || 0, away = (bay.offsetWidth + ride.offsetWidth) / 2 * face, ready = load(s);
    if (!calm) { const o = { duration: 320, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' }, k = face ? { transform: `translateX(${away}px)` } : { opacity: 0 }, out = [ride.animate(k, o), $('shade').animate(k, o)]; await out[0].finished; await ready; if (me !== turn) return; out.forEach(a => a.cancel()); }
    await ready; if (me !== turn) return;
    ride.getAnimations().concat($('shade').getAnimations()).forEach(a => a.cancel());
    ride.src = `photos/h/${s.img}.webp`; ride.alt = s.ar; bay.dataset.face = s.face; enter(s.face);
    load(on[(at + 1) % on.length]);
  };
  const find = first => {
    const f = $('fuel').value, t = $('trip').value, [lo, hi] = $('cash').value.split('-').map(Number), base = list.filter(s => s.t.includes(t)), fit = base.filter(s => !f || s.f === f), ok = fit.filter(s => (!lo && !hi) || s.p > lo && (!hi || s.p <= hi));
    const c = trips.find(x => x.id === t); $('hero').style.setProperty('--sign', c.color); $('hero').style.setProperty('--on', c.ink ?? '#fff'); $('hero').style.setProperty('--deep', c.deep ?? '52%'); $('fit').href = `trip/${t}/`;
    const near = (fit.length ? fit : base).filter(s => s.p).sort((a, b) => Math.abs(a.p - (hi || lo)) - Math.abs(b.p - (hi || lo)));
    off = !ok.length; on = off ? near.slice(0, 3) : ok; show(0, first);
  };
  bay.dataset.face = list.find(s => $('ride').src.endsWith(`/${s.img}.webp`))?.face ?? 0;
  const fresh = !$('fuel').value && $('trip').value === 'day' && $('cash').value === '0-0'; find(fresh);
  $('say').onchange = () => find(); $('say').onsubmit = e => e.preventDefault(); $('next').onclick = () => show(at + 1); $('prev').onclick = () => show(at - 1);
  let x = null; bay.onpointerdown = e => { x = e.clientX; }; addEventListener('pointerup', e => { if (x !== null && on.length > 1 && Math.abs(e.clientX - x) > 40) show(at + (e.clientX > x ? 1 : -1)); x = null; }); addEventListener('pointercancel', () => { x = null; });
  document.querySelector('.jump').onclick = e => { const k = e.target.dataset.km; if (k) { const li = $(`km${k}`), lane = $('lane'); lane.scrollBy({ left: li.getBoundingClientRect().right - lane.getBoundingClientRect().right + 16, behavior: calm ? 'auto' : 'smooth' }); } };
} else if (bay) enter(+bay.dataset.face);

if ($('rows')) {
  const rows = [...$('rows').children], run = () => {
    const q = norm($('q')?.value ?? '').split(' '), f = $('lf')?.value, d = +$('ls').value;
    const on = rows.filter(r => (!f || r.dataset.f === f) && q.every(w => r.dataset.q.includes(w))).sort((a, b) => !a.dataset.p - !b.dataset.p || (a.dataset.p - b.dataset.p) * d);
    $('rows').replaceChildren(...on); $('none').textContent = on.length ? `${on.length} ${on.length > 2 && on.length < 11 ? 'سكوترات' : 'سكوتر'}` : 'مفيش سكوتر بالاسم ده. جرّب اسم الماركة لوحده.';
  };
  document.querySelectorAll('#q,#lf,#ls').forEach(e => { e.oninput = run; }); run();
}

document.querySelector('.inks')?.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('.inks button').forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelectorAll('.reel').forEach(r => { r.hidden = r.dataset.c !== b.dataset.c; });
});

if ($('pay')) {
  const { price, year } = $('pay').dataset, run = () => { const d = +$('down').value, m = monthly(+price, d, +$('mon').value, +year); $('dv').textContent = `${num(d)} جنيه`; $('mv').textContent = `${num(m.month)} جنيه`; $('tv').textContent = `الإجمالي في الآخر ${num(m.total)} جنيه`; };
  $('down').oninput = $('mon').onchange = run; run();
}
