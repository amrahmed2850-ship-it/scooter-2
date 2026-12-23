// node build.mjs → الفكرة التانية لموقع البطل («رايح فين؟»). البيانات والصور من ../batal-site عشان أي سعر يتعدّل مرة واحدة. متعدّلش الـHTML بإيدك.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { stockOf, num, motor, rangeOf, searchText, norm, monthly, FUEL, CHECKED, priceWord, byPrice } from '../batal-site/js/data.js'; import { PHOTOS, pic } from '../batal-site/js/photos.js'; import { content, ELECTRIC_LICENSE } from '../batal-site/content.mjs';
import { TRIPS, mainTrip } from './trips.mjs';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const SRC = '../batal-site/', w = {}; vm.runInNewContext(readFileSync(`${SRC}shop.js`, 'utf8'), { window: w });
const S = { ...w.SHOP, url: 'https://amrahmed2850-ship-it.github.io/scooter-2/' }, list = stockOf(S), priced = list.filter(s => s.price).sort(byPrice());
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), abs = p => new URL(p, S.url).href, path = s => `scooters/${s.slug}/`;
const full = s => `${s.ar}${/كهرباء/.test(s.ar) || s.fuel === 'petrol' ? '' : ' كهرباء'}${s.ar.includes(s.cc) || !motor(s) ? '' : ` ${motor(s)}`}`;
const NAMES = { s: 'الجنب اليمين', q: 'من قدام يمين', f: 'الوش', ql: 'من قدام شمال', l: 'الجنب الشمال', bl: 'من ورا شمال', r: 'من ورا', b: 'من ورا يمين' }, RING = Object.keys(NAMES);
// الصورة اللي بتتحرك في الهيرو: جنب لو موجود. face = السكوتر باصص يمين (1) ولا شمال (-1)، عشان يدخل سايق لقدام
const FACE = { s: 1, q: 1, b: 1, l: -1, ql: -1, bl: -1 };
const rider = id => { for (const k of ['s', 'l', 'q', 'ql', 'b', 'bl', 'f', 'r']) for (const c of PHOTOS[id]) if (c.views[k]) return { img: c.views[k], face: FACE[k] ?? 0 }; };
const used = new Set, shot = (v, d = 't') => { used.add(`${d}/${v}.webp`); return `photos/${d}/${v}.webp`; };
const img = (root, v, alt, o = {}) => `<img src="${root}${shot(v, o.d)}" alt="${esc(alt)}" width="${o.d === 'h' ? 1000 : 560}" height="${o.d === 'h' ? 714 : 400}"${o.now ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.id ? ` id="${o.id}"` : ''}>`;
const I = (d, z = 22) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ARROW = 'M20 12H5M11 5l-7 7 7 7', PHONE = 'M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2z';
const tel = S.phones[0], chat = m => S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}` : `tel:${tel}`, CALL = S.whatsapp ? 'ابعت على واتساب' : 'كلّم المعرض';

// نمرة السعر: كل خانة عمود أرقام من 0 لـ9 بيلف لحد الرقم المطلوب
const digits = n => num(n).split('').map(c => c === ',' ? '<i>,</i>' : `<b style="--d:${c}">${'0123456789'.split('').map(x => `<span>${x}</span>`).join('')}</b>`).join('');
const plate = (s, id = '') => `<div class="plate"${id && ` id="${id}"`}><p class="band"><span>${s.price ? priceWord(s) : 'السعر'}</span><span lang="en">EGP</span></p>${s.price ? `<p class="num" dir="ltr" aria-hidden="true">${digits(s.price)}</p><span class="sr">${num(s.price)} جنيه</span>` : '<p class="num ask">اسأل عنه</p>'}</div>`;
const count = n => `${n} ${n > 2 && n < 11 ? 'سكوترات' : 'سكوتر'}`;
const style = t => `--sign:${t.color};--on:${t.ink ?? '#fff'}${t.deep ? `;--deep:${t.deep}` : ''}`;

const HELP = [['faq/', 'أسئلة بتتسأل كتير'], ['blog/', 'المدونة']];
const page = ({ dir, title, desc, og, ld = [], body, cls = '', data }) => {
  const root = '../'.repeat(dir.split('/').length - 1); if (og) used.add(`og/${og}.jpg`);
  mkdirSync(dir || '.', { recursive: true });
  writeFileSync(`${dir}index.html`, `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${abs(dir)}"><meta name="robots" content="${S.demo ? 'noindex' : 'index,follow,max-image-preview:large'}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(dir)}">${og ? `<meta property="og:image" content="${abs(`photos/og/${og}.jpg`)}">` : ''}<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${root}logo.webp"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${root}style.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Changa:wght@600;800&family=Readex+Pro:wght@400;600&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Changa:wght@600;800&family=Readex+Pro:wght@400;600&display=swap"></noscript>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [dealer, ...ld] }).replace(/</g, '\\u003c')}</script></head>
<body class="${cls}"><a class="skip" href="#main">روح للمحتوى</a>${S.demo ? `<p class="notice">${S.notice}</p>` : ''}
<header><a class="logo" href="${root || './'}"><img src="${root}logo.webp" alt="" width="42" height="52"><span>${S.name}</span></a><nav aria-label="القائمة"><a href="${root}all/"${dir === 'all/' ? ' aria-current="page"' : ''}>كل السكوترات</a><a class="call" href="tel:${tel}">${I(PHONE, 20)}<span>كلّم المعرض</span></a></nav></header>
<main id="main">${body(root)}</main>
<footer><div class="wrap"><div class="where"><h2>تعالى شوفه بعينك</h2>${S.branches.map(b => `<p>${esc(b)}</p>`).join('')}<p>${esc(S.hours)}</p><p class="go"><a class="btn" href="${S.map}" target="_blank" rel="noopener">افتح الخريطة</a>${S.phones.map(p => `<a class="btn line" href="tel:${p}"><bdi>${p}</bdi></a>`).join('')}</p></div>
<nav aria-label="المشاوير"><h3>رايح فين؟</h3>${TRIPS.map(t => `<a href="${root}trip/${t.id}/">${t.name}</a>`).join('')}</nav><nav aria-label="معلومات"><h3>قبل ما تشتري</h3>${HELP.map(([d, t]) => `<a href="${root}${d}">${t}</a>`).join('')}</nav></div>
<p class="fine">${esc(S.name)}، ${S.city}. الأسعار استرشادية لحد ما يأكدها المعرض، مراجعة ${CHECKED}.${S.social.tiktok ? ` <a href="${S.social.tiktok}" target="_blank" rel="noopener">فيديوهات المعرض على تيك توك</a>` : ''}</p></footer>
${data ? `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}<script type="module" src="${root}app.js"></script></body></html>`);
  urls.push(dir);
};
const urls = [], dealer = { '@type': 'MotorcycleDealer', '@id': abs('#dealer'), name: S.name, url: S.url, telephone: `+2${tel}`, image: abs('logo.webp'), address: { '@type': 'PostalAddress', streetAddress: S.address, addressLocality: S.city, addressCountry: 'EG' } };
const crumbs = (...c) => ({ '@type': 'BreadcrumbList', itemListElement: [['الرئيسية', ''], ...c].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const faqLd = q => ({ '@type': 'FAQPage', mainEntity: q.map(([name, a]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replaceAll('{root}', S.url) } })) });
const asks = (q, root) => `<div class="asks">${q.map(([k, v]) => `<details><summary>${k}</summary><p>${v.replaceAll('{root}', root)}</p></details>`).join('')}</div>`;
const trail = (root, ...c) => `<nav class="trail" aria-label="مسار الصفحة"><a href="${root || './'}">الرئيسية</a>${c.map(([t, h]) => ` / ${h ? `<a href="${root}${h}">${t}</a>` : `<span>${t}</span>`}`).join('')}</nav>`;

const facts = s => [FUEL[s.fuel], motor(s), s.speed && `${s.speed} كم/س`, s.range && rangeOf(s)].filter(Boolean).slice(0, 4);
const row = (s, root) => `<li class="row" data-q="${esc(searchText(s))}" data-f="${s.fuel}" data-p="${s.price ?? ''}" style="${style(mainTrip(s))}"><a href="${root}${path(s)}"><span class="pad">${img(root, pic(s.id, true), '')}</span><span class="txt"><strong>${esc(full(s))}</strong><span>${s.line}</span><small>${facts(s).join('، ')}</small></span><span class="tag">${s.price ? `<b>${num(s.price)}</b> جنيه` : 'اسأل عن السعر'}</span></a></li>`;

// ---------- الرئيسية ----------
const cheap = f => list.filter(s => s.fuel === f).sort(byPrice()), [e0, p0] = [cheap('electric')[0], cheap('petrol')[0]], far = list.filter(s => s.range).sort((a, b) => b.range[1] - a.range[1])[0], says = s => `${full(s)} بسعر استرشادي ${num(s.price)} جنيه`;
const { faq, posts, policies } = content({ S, says, num, e0, p0, far, rangeOf }); HELP.push(...policies.map(p => [p.dir, p.nav]));
const finder = list.toSorted((a, b) => (S.front.indexOf(a.id) + 1 || 99) - (S.front.indexOf(b.id) + 1 || 99)).map(s => ({ ar: full(s), line: s.line, p: s.price ?? 0, w: s.price ? priceWord(s) : 'السعر', f: s.fuel, u: path(s), t: TRIPS.filter(t => t.test(s)).map(t => t.id), ...rider(s.id) }));
finder.forEach(s => shot(s.img, 'h'));
const first = finder.find(s => s.t.includes('day')), firstS = list.find(s => path(s) === first.u);
const pick = (id, label, opts) => `<select id="${id}" aria-label="${label}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
const STOPS = [0, 30000, 50000, 80000, 120000, 250000], stopName = n => `${n / 1000} ألف`;
const lane = root => STOPS.map((n, i) => { const top = STOPS[i + 1] ?? Infinity, on = priced.filter(s => s.price >= n && s.price < top); return `<li class="stone" id="km${i}"><span>${n ? 'من' : 'لحد'}</span><b>${stopName(n || STOPS[1])}</b></li>${on.map(s => `<li><a href="${root}${path(s)}">${img(root, pic(s.id, true), '')}<strong>${esc(s.ar)}</strong><span><b>${num(s.price)}</b> جنيه</span></a></li>`).join('')}`; }).join('');
const shown = new Set, homeQ = [['أرخص سكوتر عندكم بكام؟', `الكهرباء بيبدأ من ${says(e0)}، والبنزين من ${says(p0)}، حسب مراجعة ${CHECKED}.`], ['السكوتر الكهرباء محتاج رخصة؟', ELECTRIC_LICENSE], ...faq.flatMap(g => g[1]).filter(q => /أقسّط|أرجّع|نهائية/.test(q[0]))];
page({ dir: '', cls: 'home', title: `${S.name} | سكوترات كهرباء وبنزين في ${S.city}`, desc: `قولنا رايح فين ومعاك كام، ونطلّعلك السكوتر المناسب من ${list.length} موديل كهرباء وبنزين في ${S.city}، بالسعر والصور والمواصفات.`, og: pic(list[0].id), ld: [faqLd(homeQ)], data: { list: finder, trips: TRIPS.map(({ id, color, ink, deep }) => ({ id, color, ink, deep })) },
  body: root => `<section class="hero" id="hero" style="${style(TRIPS[0])}"><h1 class="sr">${S.name}: سكوترات كهرباء وبنزين في ${S.city}</h1>
<form class="say" id="say"><p>عايز سكوتر ${pick('fuel', 'النوع', [['', 'أي نوع'], ['electric', 'كهرباء'], ['petrol', 'بنزين']])} ${pick('trip', 'المشوار', TRIPS.map(t => [t.id, t.to]))} ${pick('cash', 'الميزانية', [['0-0', 'بأي ميزانية'], ...STOPS.slice(1, 5).map(n => [`0-${n}`, `لحد ${stopName(n)}`]), ['120000-0', 'فوق 120 ألف']])}</p></form>
<div class="bay" id="bay"><i class="shade" id="shade"></i>${img(root, first.img, full(firstS), { d: 'h', now: true, id: 'ride' })}</div>
<div class="desk"><div class="who" aria-live="polite"><p class="name" id="name">${full(firstS)}</p><p id="line">${firstS.line}</p></div>${plate(firstS, 'plate')}
<div class="turns"><button type="button" id="prev" aria-label="السكوتر اللي قبله">${I('M9 5l7 7-7 7')}</button><span id="count" aria-live="polite"></span><button type="button" id="next" aria-label="السكوتر اللي بعده">${I('M15 5l-7 7 7 7')}</button></div>
<p class="go"><a class="btn" id="more" href="${first.u}">شوف التفاصيل</a><a class="btn line" id="fit" href="trip/day/">كل الاختيارات</a></p></div></section>
<section class="wrap" id="signs"><h2>رايح فين؟</h2><p class="lead">امشي ورا اللافتة اللي شبه مشوارك.</p><ul class="signs">${TRIPS.map(t => { const on = list.filter(t.test), a = on.filter(s => s.price).sort(byPrice())[0], face = finder.find(s => s.t.includes(t.id) && s.face && !shown.has(s.u)); shown.add(face.u); return `<li style="${style(t)}"><a href="trip/${t.id}/"><span class="txt"><strong>${t.name}</strong><span>${count(on.length)}${a ? `، من&nbsp;${num(a.price)}&nbsp;جنيه` : ''}</span></span>${img(root, face.img, '')}<span class="arrow">${I(ARROW, 34)}</span></a></li>`; }).join('')}</ul></section>
<section class="road" id="road"><div class="wrap"><h2>طريق الأسعار</h2><p class="lead">امشي من الأرخص للأغلى، وقف عند اللي في إيدك.</p><div class="jump" role="group" aria-label="روح لسعر">${STOPS.map((n, i) => `<button type="button" data-km="${i}">${n ? `من ${stopName(n)}` : 'من الأول'}</button>`).join('')}</div></div><ul class="lane" id="lane" tabindex="0" aria-label="السكوترات من الأرخص للأغلى">${lane(root)}</ul><p class="wrap note">${list.length - priced.length} سكوتر تاني سعرهم مش معلن، هتلاقيهم في <a href="all/">كل السكوترات</a>.</p></section>
<section class="wrap" id="asks"><h2>قبل ما تيجي</h2>${asks(homeQ, root)}<p class="go"><a class="btn line" href="faq/">باقي الأسئلة</a></p></section>${S.reviews.length ? `<section class="wrap"><h2>عملاء اشتروا من هنا</h2><ul class="says">${S.reviews.map(r => `<li><blockquote>${esc(r.text)}</blockquote><p>${esc(r.name)}</p></li>`).join('')}</ul></section>` : ''}` });

// ---------- المشاوير وكل السكوترات ----------
const sorter = `<div class="sorter"><label>النوع <select id="lf"><option value="">الكل</option><option value="electric">كهرباء</option><option value="petrol">بنزين</option></select></label><label>الترتيب <select id="ls"><option value="1">الأرخص الأول</option><option value="-1">الأغلى الأول</option></select></label></div>`;
for (const t of TRIPS) { const on = list.filter(t.test).sort(byPrice()), dir = `trip/${t.id}/`;
  page({ dir, title: `سكوتر ${t.to} في ${S.city}: ${on.length} موديل بالأسعار | ${S.name}`, desc: `${t.say} ${t.rule} شوف ${on.length} سكوتر بالسعر والصور والمواصفات.`, og: pic(on[0].id), ld: [crumbs([t.name, dir]), { '@type': 'ItemList', itemListElement: on.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: full(s), url: abs(path(s)) })) }],
    body: root => `<section class="top" style="${style(t)}"><div class="wrap">${trail(root, [t.name])}<h1>سكوتر ${t.to}</h1><p>${t.say}</p><small>بيدخل هنا: ${t.rule}</small></div></section><section class="wrap"><h2 class="sr">السكوترات</h2>${new Set(on.map(s => s.fuel)).size > 1 ? sorter : sorter.replace(/<label>النوع.*?<\/label>/, '')}<p id="none" role="status"></p><ul class="rows" id="rows">${on.map(s => row(s, root)).join('')}</ul></section>
<section class="wrap"><h2>مشوار تاني؟</h2><p class="others">${TRIPS.filter(x => x !== t).map(x => `<a href="${root}trip/${x.id}/" style="${style(x)}">${x.name}</a>`).join('')}</p></section>` }); }
page({ dir: 'all/', title: `كل السكوترات وأسعارها | ${S.name}`, desc: `${list.length} سكوتر كهرباء وبنزين في مكان واحد. دوّر بالاسم أو الماركة ورتّب بالسعر.`, og: pic(list[0].id), ld: [crumbs(['كل السكوترات', 'all/'])],
  body: root => `<section class="wrap first">${trail(root, ['كل السكوترات'])}<h1>كل السكوترات</h1><input type="search" id="q" placeholder="اسم أو ماركة: فيسبا، جيت، شاومي" aria-label="دوّر على سكوتر">${sorter}<p id="none" role="status"></p><ul class="rows" id="rows">${list.toSorted(byPrice()).map(s => row(s, root)).join('')}</ul></section>` });

// ---------- صفحة السكوتر ----------
const MAX = k => Math.max(...list.map(s => (k === 'range' ? s.range?.[1] : s[k]) ?? 0)), top = Object.fromEntries(['cc', 'watt', 'hp', 'speed', 'range', 'kg'].map(k => [k, MAX(k)]));
const dial = ([label, v, unit, max]) => `<li class="dial" style="--v:${(v / max).toFixed(3)}"><svg viewBox="0 0 120 92" aria-hidden="true"><path class="track" pathLength="100" d="M20.900 80A46 46 0 1 1 99.100 80"/><path class="fill" pathLength="100" d="M20.900 80A46 46 0 1 1 99.100 80"/><g class="needle"><path d="M60 56V20"/><circle cx="60" cy="56" r="5"/></g></svg><strong>${num(v)} <small>${unit}</small></strong><span>${label}</span></li>`;
rmSync('scooters', { recursive: true, force: true });
for (const s of list) { const t = mainTrip(s), name = full(s), r = rider(s.id), at = priced.indexOf(s);
  const dials = [s.cc && ['الموتور', s.cc, 'سي سي', top.cc], s.watt && ['الموتور', s.watt, 'وات', top.watt], s.hp && ['القوة', s.hp, 'حصان', top.hp], s.speed && ['السرعة القصوى', s.speed, 'كم/س', top.speed], s.range && ['أقصى مدى بالشحنة', s.range[1], 'كم', top.range], s.kg && ['الوزن', s.kg, 'كيلو', top.kg]].filter(Boolean);
  const specs = [['الماركة', s.brand], ['الموديل', s.name], ['بيشتغل بـ', FUEL[s.fuel]], ['وقت الشحن', s.charge], ['المدى بالشحنة', s.range?.[0] && rangeOf(s)], ['استهلاك البنزين', s.use && `${s.use} لتر لكل 100 كم`], ['تانك البنزين', s.tank && `${s.tank} لتر`], ['ارتفاع الكرسي', s.seat && `${s.seat} مم`], ['أقصى حمولة', s.load && `${s.load} كيلو`], ...s.more].filter(x => x[1]);
  const q = [[`سعر ${name} كام؟`, s.price ? `${priceWord(s)}: ${num(s.price)} جنيه، مراجعة ${CHECKED}. السعر النهائي بيتأكد في المعرض.` : `ملقيناش سعر مصري معلن ومؤكد. كلّم المعرض وهيقولك السعر والمتاح.`], [`${s.ar} محتاج رخصة؟`, s.fuel === 'electric' ? ELECTRIC_LICENSE : 'أيوه. سكوتر البنزين بيترخّص في المرور كموتوسيكل ومحتاج رخصة قيادة.']];
  const near = at < 0 ? [] : [priced[at - 1], priced[at + 1]], N = S.installment;
  page({ dir: path(s), cls: 'one', title: `سعر ومواصفات سكوتر ${name} | ${S.name}`, desc: `${s.line} ${s.price ? `سعر استرشادي ${num(s.price)} جنيه` : 'اسأل المعرض عن السعر'}، مع الصور من كل زاوية والمواصفات.`, og: pic(s.id),
    ld: [crumbs([t.name, `trip/${t.id}/`], [name, path(s)]), { '@type': 'Product', name: `سكوتر ${name}`, description: s.about, category: `سكوتر ${FUEL[s.fuel]}`, brand: { '@type': 'Brand', name: s.brand }, image: abs(`photos/og/${pic(s.id)}.jpg`), url: abs(path(s)), additionalProperty: [...dials.map(d => [d[0], `${d[1]} ${d[2]}`]), ...specs].map(([name, value]) => ({ '@type': 'PropertyValue', name, value: String(value) })) }, faqLd(q)],
    body: root => `<section class="hero solo" style="${style(t)}">${trail(root, [t.name, `trip/${t.id}/`], [s.ar])}<div class="bay" data-face="${r.face}"><i class="shade" id="shade"></i>${img(root, r.img, `سكوتر ${name}`, { d: 'h', now: true, id: 'ride' })}</div>
<div class="desk"><div class="who"><h1 class="name">${esc(name)}</h1><p>${s.line}</p></div>${plate(s, 'plate')}<p class="go"><a class="btn" href="${chat(`السلام عليكم، عايز أعاين سكوتر ${name}. متاح؟`)}">${CALL}</a><a class="btn line" href="#film">الصور والمواصفات</a></p></div></section>
<section class="film" id="film"><div class="wrap"><h2>لفّ حواليه</h2>${PHOTOS[s.id].length > 1 ? `<div class="inks" role="group" aria-label="اللون">${PHOTOS[s.id].map((c, i) => `<button type="button" data-c="${i}" aria-pressed="${!i}"><i style="background:${c.paint}"></i>${c.n}</button>`).join('')}</div>` : `<p class="lead">اللون في الصور: ${PHOTOS[s.id][0].n}</p>`}</div>${PHOTOS[s.id].map((c, i) => `<ul class="reel" data-c="${i}"${i ? ' hidden' : ''} tabindex="0" aria-label="صور اللون ${c.n}">${RING.filter(k => c.views[k]).map(k => `<li>${img(root, c.views[k], `${s.ar} ${c.n}، ${NAMES[k]}`, { d: 'h' })}<span>${NAMES[k]}</span></li>`).join('')}</ul>`).join('')}</section>
<section class="wrap about"><h2>الخلاصة</h2><p class="lead">${s.about}</p><div class="duo"><div class="yes"><h3>${I('M5 12.500l4.500 4.500L19 7')}امشي</h3><ul>${s.good.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="mind"><h3>${I('M12 4 2.500 20h19zM12 10v4.500M12 17.200v.1')}هدّي</h3><ul>${s.note.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="dash"><div class="wrap"><h2>على العداد</h2>${dials.length ? `<p class="lead">كل عداد آخره أعلى رقم في المعرض.</p><ul class="dials">${dials.map(dial).join('')}</ul>` : ''}<dl class="specs">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
${N && s.price ? `<section class="wrap pay" id="pay" data-price="${s.price}" data-year="${N.yearly}"><h2>قسّطه على كام شهر؟</h2><div class="calc"><div><label for="down">هدفع مقدم <output id="dv"></output></label><input type="range" id="down" min="${Math.ceil(s.price * N.minDown / 500) * 500}" max="${Math.floor(s.price * .8 / 500) * 500}" step="500" value="${Math.round(s.price * .35 / 500) * 500}"><label for="mon">والباقي على</label><select id="mon">${N.months.map(m => `<option value="${m}"${m === 24 ? ' selected' : ''}>${m} شهر</option>`).join('')}</select></div><p class="out">هتدفع كل شهر <strong id="mv"></strong><span id="tv"></span></p></div><small>مثال بفايدة ثابتة ${N.yearly * 100}% في السنة. الرقم النهائي من المعرض.</small></section>` : ''}
<section class="wrap"><h2>أسئلة عنه</h2>${asks(q, root)}</section>
${near.some(Boolean) ? `<section class="wrap"><h2>جنبه على طريق السعر</h2><ul class="near">${near.map((x, i) => x ? `<li><a href="${root}${path(x)}">${img(root, pic(x.id, true), '')}<span>${i ? 'أغلى منه على طول' : 'أرخص منه على طول'}</span><strong>${esc(x.ar)}</strong><b>${num(x.price)} جنيه</b></a></li>` : '').join('')}</ul></section>` : ''}` }); }

// ---------- صفحات المعلومات ----------
const doc = (o, inner) => page({ ...o, title: `${o.title} | ${S.name}`, ld: [crumbs([o.title, o.dir]), ...(o.ld ?? [])], body: root => `<article class="wrap doc first">${trail(root, ...(o.up ? [o.up] : []), [o.title])}<h1>${o.title}</h1>${o.lead ? `<p class="lead">${o.lead}</p>` : ''}${inner(root).replaceAll('{root}', root)}</article>` });
const parts = p => () => p.map(([h, b]) => `<h2>${h}</h2>${b}`).join('');
doc({ dir: 'faq/', title: 'أسئلة بتتسأل كتير', desc: 'الشراء والدفع والترخيص والضمان وما بعد البيع.', ld: [faqLd(faq.flatMap(g => g[1]))] }, root => faq.map(([h, q]) => `<h2>${h}</h2>${asks(q, root)}`).join(''));
doc({ dir: 'blog/', title: 'المدونة', desc: 'نصايح قصيرة قبل ما تشتري وبعد ما تستلم.', lead: 'نصايح قصيرة قبل ما تشتري وبعد ما تستلم.' }, () => `<ul class="posts">${posts.map(p => `<li><a href="${p.slug}/"><strong>${p.title}</strong><span>${p.desc}</span></a></li>`).join('')}</ul>`);
for (const p of posts) doc({ dir: `blog/${p.slug}/`, title: p.title, desc: p.desc, lead: p.lead, up: ['المدونة', 'blog/'], ld: [{ '@type': 'BlogPosting', headline: p.title, datePublished: p.date, inLanguage: 'ar-EG', url: abs(`blog/${p.slug}/`), author: { '@id': abs('#dealer') } }] }, parts(p.parts));
for (const p of policies) doc({ dir: p.dir, title: p.title, desc: p.desc, lead: p.lead }, parts(p.parts));

// ---------- ملفات مشتركة ----------
writeFileSync('shared.js', `// بيتولّد من batal-site/js/data.js\nexport const num = ${num};\nexport const norm = ${norm};\nexport const monthly = ${monthly};\n`);
for (const f of used) { const to = `photos/${f}`; if (!existsSync(to)) { mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true }); copyFileSync(`${SRC}${to}`, to); } }
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${abs(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);

// ---------- فحص ----------
import assert from 'node:assert';
for (const s of list) assert(mainTrip(s), `${s.id} من غير مشوار`);
for (const u of urls) for (const [, h] of readFileSync(`${u}index.html`, 'utf8').matchAll(/(?:href|src)="([^"#:]+)"/g)) { const p = new URL(h, abs(u)).pathname.replace(new URL(S.url).pathname, ''); assert(existsSync(p === '' ? 'index.html' : p.endsWith('/') ? `${p}index.html` : p), `${u}: لينك مكسور ${h}`); }
console.log(`✓ ${urls.length} صفحة، ${list.length} سكوتر، ${used.size} صورة، ومفيش لينك مكسور`);
