/* Luồng bên trong: cửa, trang nội dung, chi tiết, đường dẫn */
import { P, COLORS, LENS, SIZES, SHAPES, FACE, HOI, SHIP, own, price, kind, vnd } from './dulieu.js';
import { Khung, DS, dungLai } from './xem.js';
import { ic, bao, them, moGio, gioMo, luu, doiLuu, veToa, RK } from './gio.js';
import { gieo } from './nen.js';

export const TRONG = { mo: false, ten: 'gong', canh: 'gong', phu: false, troi: 0, nhay: false };
const $ = i => document.getElementById(i), A = (s, r = document) => [...r.querySelectorAll(s)], mon = f => P.find(p => p.f === f), HTML = document.documentElement;
const THU_TU = ['gong', 'ram', 'mau', 'chon'], CUA_CUA = p => p.sun ? 'ram' : 'gong';
let api, hop, cuon = 0;

/* ---------- mép ô vuông thưa dần ---------- */
function mep() { const c = document.createElement('canvas'), r = gieo(8), d = [.9, .62, .36, .17, .06]; c.width = 64; c.height = 5; const g = c.getContext('2d'); for (let y = 0; y < 5; y++) for (let x = 0; x < 64; x++) if (r() < d[4 - y]) g.fillRect(x, y, 1, 1); const u = `url(${c.toDataURL()})`; A('.to').forEach(t => { if (t.id === 'c-tat-ca') return; for (const k of ['tren', 'duoi']) { if (k === 'duoi' && t.dataset.th === 'chon') continue; const o = document.createElement('div'); o.className = 'o ' + k; o.style.webkitMaskImage = o.style.maskImage = u; t.append(o); } }); }
/* cả màn hình tan bằng lưới 16 × 10 ô */
function oVuong(phu, ms) { const c = $('oVuong'); if (api.it) return Promise.resolve(); const n = 16, m = innerWidth < innerHeight ? 26 : 10, g = c.getContext('2d'), r = gieo(5), h = Array.from({ length: n * m }, () => r() * .85); c.width = n; c.height = m; c.style.display = 'block'; const t0 = performance.now(); return new Promise(ok => { const l = t => { const k = Math.min(1, (t - t0) / ms); g.clearRect(0, 0, n, m); g.fillStyle = '#fff6ec'; h.forEach((v, i) => { if (phu ? v < k : v > k) g.fillRect(i % n, i / n | 0, 1, 1); }); if (k < 1) requestAnimationFrame(l); else { if (!phu) c.style.display = 'none'; ok(); } }; requestAnimationFrame(l); }); }

/* ---------- vào, ra ---------- */
const vitri = t => t === 'tat-ca' ? $('c-tat-ca').offsetTop : $('c-' + t).offsetTop;
/* chữ và ảnh nạp xong làm trang dài ra: giữ đúng cửa vừa mở cho tới khi khách tự cuộn */
let ghim = '', coRO = false;
function nhinCo() {
  if (coRO) return; coRO = true;
  const ro = new ResizeObserver(() => { if (ghim && TRONG.mo && Math.abs(hop.scrollTop - vitri(ghim)) > 2) { hop.scrollTo({ top: vitri(ghim), behavior: 'instant' }); theoCuon(); } });
  A('.cua').forEach(c => ro.observe(c)); ro.observe(hop);
  for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) hop.addEventListener(k, () => ghim = '', { passive: true });
}
function datTen(t) { TRONG.ten = t; A('.vien [data-th]').forEach(a => { const on = TRONG.mo && a.dataset.th === t; a.setAttribute('aria-current', on); if (on && innerWidth < 861) a.scrollIntoView({ block: 'nearest', inline: 'center' }); }); }
export function vao(t, nhanh) {
  ghim = t;
  if (TRONG.mo) { if (t === TRONG.ten && Math.abs(hop.scrollTop - vitri(t)) < 60) return; const nhay = () => { hop.scrollTo({ top: vitri(t), behavior: 'instant' }); TRONG.nhay = true; theoCuon(); }; if (nhanh || api.it) return nhay(); return void oVuong(true, 640).then(() => { nhay(); setTimeout(() => oVuong(false, 760), 60); }); }
  ghim = t; nhinCo();
  TRONG.mo = true; const c = t === 'tat-ca' ? 'chon' : t; TRONG.canh = c; hop.inert = false; $('ngoai').inert = true; HTML.classList.add('trong-mo'); hop.scrollTo({ top: vitri(t), behavior: 'instant' });
  if (t === 'tat-ca' && !nhanh && !api.it) { oVuong(true, 520).then(() => { api.vaoTrong(true, true); hop.classList.add('hien'); theoCuon(); setTimeout(() => oVuong(false, 700), 80); }); } else { api.vaoTrong(true, nhanh || t === 'tat-ca'); clearTimeout(cuon); cuon = setTimeout(() => { hop.classList.add('hien'); theoCuon(); }, nhanh || api.it || !api.coCanh() ? 0 : 820); } datTen(t);
}
export function ra() { if (!TRONG.mo) return; clearTimeout(cuon); const i = THU_TU.indexOf(TRONG.canh) + 1; TRONG.mo = false; TRONG.phu = false; hop.classList.remove('hien'); hop.inert = true; $('ngoai').inert = false; HTML.classList.remove('trong-mo'); A('.cua.hien').forEach(e => e.classList.remove('hien')); api.toi(api.NGHI[i], true); api.vaoTrong(false); DS.forEach(k => k.bat(false)); datTen(''); }
function theoCuon() {
  if (!TRONG.mo) return; const y = hop.scrollTop, h = hop.clientHeight, C = A('.cua'); let gan = C[0], phu = false; C.forEach(c => { if (Math.abs(c.offsetTop - y) < Math.abs(gan.offsetTop - y)) gan = c; c.classList.toggle('hien', c.offsetTop < y + h * .55 && c.offsetTop + c.offsetHeight > y + h * .3); });
  A('.to').forEach(t => { if (t.offsetTop <= y + 1 && t.offsetTop + t.offsetHeight >= y + h - 1) phu = true; }); if ($('c-chon').nextElementSibling.offsetTop <= y + 1) phu = true; if (gan.dataset.th !== TRONG.canh) { TRONG.canh = gan.dataset.th; TRONG.nhay = phu || TRONG.phu; } TRONG.phu = phu; TRONG.troi = Math.max(-1, Math.min(1, (y - gan.offsetTop) / h));
  const giua = y + h * .5, s = A('.cua,.to').filter(e => e.offsetTop <= giua).pop(); if (s && s.dataset.th !== TRONG.ten) datTen(s.dataset.th);
}

/* ---------- mảnh giao diện dùng chung ---------- */
const nutMau = (ds, k) => Object.entries(ds).map(([m, v]) => `<button data-${k}="${m}" title="${v[0]}" aria-label="${k === 'c' ? 'Gọng' : 'Tròng'} ${v[0]}" style="--c:${k === 'c' && v[2] ? `linear-gradient(135deg,#fff,${v[1]} 55%)` : v[1]}"></button>`).join('');
const danhDau = (host, k, v) => A(`[data-${k}]`, host).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(v)));
const them_ = l => l ? ', thêm ' + vnd(l) : '';

function dungGong() {
  $('doiGong').innerHTML = [['ong', 'ng-ong', 'Cô gái Việt đeo gọng tròn đen vàng giữa chợ hoa'], ['may', 'ng-may', 'Chàng trai Việt đeo gọng tròn kim loại bạc, sau lưng là biển mây Đà Lạt']].map(([f, a, alt]) => { const p = mon(f); return `<article class="the h"><a class="a" href="#kinh-${f}" tabindex="-1"><img src="g4/${a}.webp" alt="${alt}" loading="lazy"></a><div class="t"><h3>${p.n}</h3><a class="nut" href="#kinh-${f}">Xem kỹ</a><strong>${vnd(price(own(p)))}</strong><p>${p.d}</p></div></article>`; }).join('');
  $('cgChon').innerHTML = Object.entries(SIZES).map(([k, v]) => `<button data-z="${k}">${v[0]}</button>`).join('');
  const ve = z => { const [a, b, c] = SIZES[z][2].split('-').map(Number), s = SIZES[z][1], w = 128 * s, g = 46 * s, cx = 210, l = cx - g / 2 - w / 2, r = cx + g / 2 + w / 2, d = 250 * s; danhDau($('cgChon'), 'z', z); const hep = innerWidth < 861, n = (x1, x2, y, t, m) => `<path d="M${x1} ${y - 7}v14M${x2} ${y - 7}v14M${x1} ${y}H${x2}" stroke="#e8431a" stroke-width="2.500" fill="none"/><text x="${(x1 + x2) / 2}" y="${y - 14}">${t}</text><text class="n" x="${(x1 + x2) / 2}" y="${y + 26}">${m}</text>`;
    $('cgHinh').innerHTML = `<svg viewBox="${hep ? '0 0 420 430' : '0 0 760 270'}" role="img" aria-label="Cỡ ${SIZES[z][0].toLowerCase()}: tròng ${a}, cầu mũi ${b}, càng ${c} mm"><g fill="none" stroke="#14302b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><circle cx="${l}" cy="140" r="${w / 2}" fill="#dcf1e8"/><circle cx="${r}" cy="140" r="${w / 2}" fill="#dcf1e8"/><path d="M${l + w / 2} 128q${g / 2} -26 ${g} 0"/></g><g${hep ? ' transform="translate(-372 234)"' : ''}><g fill="none" stroke="#14302b" stroke-linecap="round" stroke-linejoin="round" stroke-width="11"><path d="M455 112h${d - 62}q34 0 48 52M455 96v32"/></g>${n(455, 455 + d, 62, c, 'Chiều dài càng')}</g>${n(l - w / 2, l + w / 2, 30, a, 'Bề ngang tròng')}${n(l + w / 2, r - w / 2, 212, b, 'Cầu mũi')}</svg>`; };
  $('cgChon').onclick = e => { const b = e.target.closest('button'); if (b) ve(b.dataset.z); }; ve('m');
}
function dungRam() {
  const K = Khung($('skK'), api.coCanh), ds = P.filter(p => p.sun); $('skKe').innerHTML = ds.map(p => `<button data-f="${p.f}" aria-label="${p.n}"><img src="g4/k-${p.f}-n.webp" alt="" loading="lazy"><span>${p.n}</span></button>`).join(''); let at;
  const dat = f => { const p = at = mon(f); $('skTen').textContent = p.n; $('skMo').textContent = p.d; $('skGia').textContent = vnd(price(own(p))); $('skXem').href = '#kinh-' + f; danhDau($('skKe'), 'f', f); K.dat(p, own(p)); if (!api.it) A('.sk-chu>*').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: i * 50, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); };
  $('skKe').onclick = e => { const b = e.target.closest('button'); if (b) { dat(b.dataset.f); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: api.it ? 'auto' : 'smooth' }); } }; $('skMua').onclick = () => them(at, own(at)); dat('man');
  $('nguoi').innerHTML = [['man', 'bia', 'Cô gái Việt mặc áo dài hồng đào, đeo kính mắt mèo đỏ bên giàn hoa giấy'], ['pho', 'ng-pho', 'Cô gái đeo kính mắt mèo trắng trên phố Sài Gòn'], ['nang', 'ng-nang', 'Cô gái cài hoa sứ, đeo kính hồng đào bên hồ bơi'], ['cam', 'ng-cam', 'Chàng trai cười bên hồ bơi, đeo kính vuông màu cam']].map(([f, a, alt], i) => `<a class="h" style="--n:${i ? i - 1 : 0}" href="#kinh-${f}"><img src="g4/${a}.webp"${f === 'man' ? ' srcset="g4/n-bia.webp 1440w,g4/bia.webp 1920w" sizes="(max-width:860px) 860px,94vw"' : ''} alt="${alt}" loading="lazy"><span>${mon(f).n}<small>${vnd(price(own(mon(f))))}</small></span></a>`).join('');
}
function dungMau() {
  const K = Khung($('pmK'), api.coCanh); let p = mon('keo'), o = own(p); $('pmDang').innerHTML = P.map(q => `<button data-f="${q.f}">${q.n}</button>`).join(''); $('pmGong').innerHTML = nutMau(COLORS, 'c'); $('pmTrong').innerHTML = nutMau(LENS, 'l');
  const ve = () => { $('pmTen').textContent = COLORS[o.c][0].toLowerCase(); $('pmG').textContent = COLORS[o.c][0]; $('pmL').textContent = LENS[o.l][0] + them_(LENS[o.l][4]); $('pmGia').textContent = vnd(price(o)); danhDau($('pmDang'), 'f', p.f); danhDau($('pmGong'), 'c', o.c); danhDau($('pmTrong'), 'l', o.l); K.dat(p, { ...o }); };
  document.querySelector('.pm-bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.f) { p = mon(d.f); o = { ...own(p), c: o.c, l: o.l }; } else if (d.c) o.c = d.c; else if (d.l) o.l = d.l; else if (b.id === 'pmMua') return them(p, { ...o }); ve(); }; ve();
}
function dungChon() {
  $('mat').innerHTML = FACE.map((f, i) => `<button data-i="${i}"><svg viewBox="0 0 70 100" aria-hidden="true"><path d="${f[1]}"/></svg>${f[0]}</button>`).join('');
  const ve = (i, dong) => { const f = FACE[i]; danhDau($('mat'), 'i', i); $('gyT').textContent = f[2]; $('gyP').textContent = f[3]; $('gyDS').innerHTML = f[4].map(mon).map(p => `<a href="#kinh-${p.f}"><img src="g4/s-${p.f}.webp" alt="" loading="lazy"><b>${p.n}<small>${vnd(price(own(p)))}</small></b></a>`).join(''); if (dong && !api.it) A('.gy-ds a').forEach((e, k) => e.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: k * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); };
  $('mat').onclick = e => { const b = e.target.closest('button'); if (b) ve(+b.dataset.i, true); }; ve(1);
  $('hoiDS').innerHTML = HOI.filter(h => h[1]()).map((h, i) => `<details name="hoi"${i ? '' : ' open'}><summary>${h[0]}${ic('plus')}</summary><p>${h[1]()}</p></details>`).join('');
}
/* ---------- tất cả mẫu ---------- */
const TAB = [['Tất cả', () => 1], ['Kính râm', p => p.sun], ['Gọng kính', p => !p.sun], ['Đã lưu', p => luu.includes(p.f)]], tran = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); let tab = 0, re = false;
function veLuoi() { const w = tran($('q').value).split(/\s+/).filter(Boolean); let L = P.filter(p => TAB[tab][1](p) && w.every(x => tran(p.n + ' ' + kind(p) + ' ' + COLORS[p.c][0]).includes(x))); if (re) L = [...L].sort((a, b) => price(own(a)) - price(own(b))); A('[data-tab]').forEach((b, i) => b.setAttribute('aria-pressed', i === tab)); $('reTruoc').setAttribute('aria-pressed', re); $('soMau').textContent = L.length + ' mẫu';
  $('luoi').innerHTML = L.length ? L.map(p => `<article class="sp"><a class="a" href="#kinh-${p.f}"><img src="g4/s-${p.f}.webp" alt="${kind(p)} ${p.n}" loading="lazy"><img class="ng" src="g4/d-${p.f}.webp" alt="" loading="lazy"></a><button class="tr" data-luu="${p.f}" aria-label="Lưu mẫu ${p.n}" aria-pressed="${luu.includes(p.f)}">${ic('heart')}</button><div class="d"><h4>${p.n}</h4><strong>${vnd(price(own(p)))}</strong><small>${kind(p)}</small><button class="them" data-them="${p.f}" aria-label="Thêm ${p.n} vào giỏ">Thêm vào giỏ</button></div></article>`).join('') : `<p class="trongr">${tab === 3 && !luu.length ? 'Bạn chưa lưu mẫu nào. Bấm hình trái tim trên ảnh kính để lưu.' : 'Chưa có mẫu nào khớp. Bạn thử từ khác nhé.'}</p>`; }

/* ---------- chi tiết ---------- */
let ctK, ctP = null, ctO, ctNguon = null, ctSau = 'tat-ca'; const NGUOI = { man: ['bia', '66%'], keo: ['nhom', '36%'], gio: ['nhom', '62%'] };
function veCT() { const o = ctO; $('ctG').textContent = COLORS[o.c][0]; $('ctL').textContent = LENS[o.l][0] + them_(LENS[o.l][4]); $('ctC').textContent = SIZES[o.z][2].split('-').join(' - ') + ' mm'; $('ctGia').textContent = vnd(price(o)); danhDau($('ctGong'), 'c', o.c); danhDau($('ctTrong'), 'l', o.l); danhDau($('ctCo'), 'z', o.z); danhDau($('ctDo'), 'r', o.r || '0'); }
function xemKieu(k) { danhDau($('ctXem'), 'k', k); const a = $('ctAnh'), p = ctP; ctK.bat(k === '3'); a.hidden = k === '3'; if (k === '3') return; const [f, x] = k === 'ng' ? NGUOI[p.f] || ['ng-' + p.f, '50%'] : [p.f, '50%']; a.style.objectPosition = x + ' 50%'; a.src = `g4/${innerWidth < 861 && !f.startsWith('ng-') ? 'n-' : ''}${f}.webp`; a.alt = k === 'ng' ? 'Người đeo kính ' + p.n : kind(p) + ' ' + p.n; }
function moCT(p, nhanh) { const c = $('ct'), moi = !c.classList.contains('hien'); ctP = p; ctO = own(p); const i = P.indexOf(p); $('ctTen').textContent = p.n; $('ctLoai').textContent = kind(p); $('ctMo').textContent = p.d; $('ctTruoc').href = '#kinh-' + P[(i + 7) % 8].f; $('ctSau').href = '#kinh-' + P[(i + 1) % 8].f; $('ctTruoc').setAttribute('aria-label', 'Mẫu trước: ' + P[(i + 7) % 8].n); $('ctSau').setAttribute('aria-label', 'Mẫu sau: ' + P[(i + 1) % 8].n); $('ctLuu').dataset.luu = p.f; $('ctLuu').setAttribute('aria-pressed', luu.includes(p.f)); DS.forEach(k => k !== ctK && k.bat(false)); ctK.dat(p, { ...ctO }); xemKieu(api.coCanh() ? '3' : 'sp'); veCT(); veToa(ctO); c.scrollTop = 0; document.querySelector('.ct-phai').scrollTop = 0;
  if (moi) { const r = ctNguon?.getBoundingClientRect(); c.style.setProperty('--x', r && r.width ? r.left + r.width / 2 + 'px' : '50%'); c.style.setProperty('--y', r && r.width ? r.top + r.height / 2 + 'px' : '50%'); void c.offsetWidth; c.classList.add('hien'); c.inert = false; hop.inert = true; setTimeout(() => { if (c.classList.contains('hien')) HTML.classList.add('chitiet'); }, nhanh ? 0 : 900); $('ctTen').focus({ preventScroll: true }); } else if (!api.it) A('#ctTen,#ctLoai,#ctMo').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 50, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); document.title = 'Kính ' + p.n + ', Mattica'; }
function dongCT() { const c = $('ct'); if (!c.classList.contains('hien')) return; c.classList.remove('hien'); c.inert = true; HTML.classList.remove('chitiet'); ctP = null; ctK.bat(false); if (TRONG.mo) hop.inert = false; document.title = 'Kính mắt Mattica'; ctNguon?.focus?.({ preventScroll: true }); setTimeout(soi, 50); }

/* ---------- đường dẫn ---------- */
let dau = true;
function duong() { const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^kinh-([a-z]+)$/), p = m && mon(m[1]); moGio(false);
  if (p) { if (!TRONG.mo) vao(dau ? CUA_CUA(p) : 'tat-ca', true); moCT(p, dau); } else { dongCT(); if (THU_TU.includes(h) || h === 'tat-ca') vao(h, dau); else if (!dau || h === 'mattica') { if (h !== 'cuoi') TRONG.mo ? ra() : h === 'mattica' && api.toi(0); } } dau = false; }
/* khung 3D chỉ chạy khi thấy */
let soi = () => { };

export function moTrong(a) {
  api = a; hop = $('trong'); mep(); dungGong(); dungRam(); dungMau(); dungChon();
  $('loc').insertAdjacentHTML('afterbegin', TAB.map((t, i) => `<button data-tab="${i}">${t[0]}</button>`).join('') + '<button id="reTruoc" aria-pressed="false">Giá thấp trước</button>'); veLuoi(); $('q').oninput = veLuoi; $('loc').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab) tab = +b.dataset.tab; else re = !re; veLuoi(); };
  $('ghep').innerHTML = [['may', 'd-may', 12], ['pho', 'd-pho', -6], ['man', 'bia', 4], ['cam', 'd-cam', -9], ['ong', 'd-ong', 10]].map(([f, s, y], i) => `<a class="${i === 2 ? 'r' : ''}" href="#kinh-${f}" style="--n:${i};--y:${y}" aria-label="Kính ${mon(f).n}"><img src="g4/${s === 'bia' ? 'd-man' : s}.webp" alt="" loading="lazy"></a>`).join('');
  ctK = Khung($('ctK'), api.coCanh); $('ctGong').innerHTML = nutMau(COLORS, 'c'); $('ctTrong').innerHTML = nutMau(LENS, 'l'); $('ctCo').innerHTML = Object.entries(SIZES).map(([k, v]) => `<button data-z="${k}">${v[0]}</button>`).join(''); $('ctDo').innerHTML = Object.entries(RK).map(([k, v]) => `<button data-r="${k}">${v}</button>`).join(''); $('ctXem').innerHTML = '<button data-k="3">Xoay 3D</button><button data-k="sp">Ảnh kính</button><button data-k="ng">Khi đeo</button>'; if (!api.coCanh()) $('ctXem').firstChild.remove();
  $('ctGiao').textContent = `Giao trong ngày ${vnd(SHIP.nhanh[2])}, giao tiêu chuẩn ${SHIP.tc[1]} ${vnd(SHIP.tc[2])}.`; $('ctXem').onclick = e => { const b = e.target.closest('button'); if (b) xemKieu(b.dataset.k); };
  document.querySelector('.ct-phai').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.c) ctO.c = d.c; else if (d.l) ctO.l = d.l; else if (d.z) ctO.z = d.z; else if (d.r) { ctO.r = d.r; veCT(); return veToa(ctO); } else return; veCT(); ctK.dat(ctP, { ...ctO }); if (api.coCanh()) xemKieu('3'); });
  $('ctMua').onclick = () => them(ctP, { ...ctO }); $('ctDong').onclick = () => { location.hash = TRONG.ten || 'tat-ca'; };
  document.addEventListener('click', e => { const l = e.target.closest('[data-luu]'); if (l) { doiLuu(l.dataset.luu); if (tab === 3) veLuoi(); return; } const t = e.target.closest('.sp [data-them]'); if (t) { const p = mon(t.dataset.them); return them(p, own(p)); } if (e.target.closest('[data-gio]')) return moGio(true); const x = e.target.closest('[data-xuong]'); if (x) { const n = x.closest('.cua').nextElementSibling; return hop.scrollTo({ top: n.offsetTop, behavior: api.it ? 'auto' : 'smooth' }); } const a = e.target.closest('a[href^="#"]'); if (a) { if (/^#kinh-/.test(a.hash) && !a.closest('.ct')) ctNguon = a; if (a.hash === location.hash) { e.preventDefault(); duong(); } } });
  $('nTim').onclick = () => { tab = 0; veLuoi(); location.hash === '#tat-ca' ? duong() : location.hash = 'tat-ca'; setTimeout(() => $('q').focus({ preventScroll: true }), api.it ? 50 : 1400); }; $('nLuu').onclick = () => { tab = 3; $('q').value = ''; veLuoi(); location.hash === '#tat-ca' ? duong() : location.hash = 'tat-ca'; };
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (gioMo()) moGio(false); else if (ctP) $('ctDong').click(); else if (TRONG.mo) location.hash = 'mattica'; });
  let cho = 0; hop.addEventListener('scroll', () => { if (!cho) cho = requestAnimationFrame(() => { cho = 0; theoCuon(); }); }, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { root: hop, rootMargin: '0px 0px -8% 0px' }); A('.to .h').forEach(e => io.observe(e));
  const th = new Map, kh = [...DS].filter(k => k !== ctK); soi = () => { if (ctP) return; const t = kh.filter(k => th.get(k.host)); kh.forEach(k => { if (!t.includes(k)) k.bat(false); }); t[0] && TRONG.mo && t[0].bat(true); }; const i3 = new IntersectionObserver(es => { es.forEach(e => th.set(e.target, e.isIntersecting)); soi(); }, { root: hop, threshold: .15 }); kh.forEach(k => i3.observe(k.host));
  addEventListener('hashchange', duong); if (!api.DUNG) duong();
}
