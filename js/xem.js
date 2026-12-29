/* Khung xem kính 3D dùng chung một máy vẽ: đứng trên bệ đá giữa hồ, kéo ngang để xoay */
import * as THREE from 'three';
import { dungKinh } from './kinh.js';
import { troi, theoGio } from './canh.js';

export const GIO_MON = { man: 'sang', keo: 'chieu', cam: 'trua', gio: 'trua', pho: 'dem', nang: 'trua', may: 'sang', ong: 'sang' };
const MOC = { sang: .27, trua: .5, chieu: .69, dem: .9 };
export const MAY = { xa: 38, goc: .125, cao: 2.3, fov: 24, ti: .405, rong: 1.9, tl: 1.6 };

let R = null, canh, cam, G = null, cv, chu = null, env = {}, nang, nen, chay = false, px = null, goc = 0, vt = 0, xoay = 0, it = matchMedia('(prefers-reduced-motion:reduce)').matches, hong = false, dau;
export const DS = new Set();

function khoi() {
  if (R || hong) return !!R; cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Kính 3D, kéo ngang hoặc dùng phím mũi tên để xoay'); cv.tabIndex = 0;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { hong = true; return false; }
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearAlpha(0);
  canh = new THREE.Scene(); cam = new THREE.PerspectiveCamera(MAY.fov, 1, 1, 200);
  nang = new THREE.DirectionalLight('#fff', 2.4); nang.position.set(-9, 22, 13); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); Object.assign(nang.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 4, far: 60 }); nang.shadow.radius = 6; nang.shadow.bias = -.0006; nang.shadow.normalBias = .03; canh.add(nang); nen = new THREE.HemisphereLight('#fff', '#ffd9bf', .5); canh.add(nen);
  const s = new THREE.Mesh(new THREE.CircleGeometry(9.7, 64), new THREE.ShadowMaterial({ color: '#2a1608', opacity: .34 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; canh.add(s);
  cv.onpointerdown = e => { px = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (px === null) return; const d = e.clientX - px; px = e.clientX; goc += d * .011; vt = d * .006; if (it) ve(); }; cv.onpointerup = cv.onpointercancel = () => px = null;
  cv.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); vt = k * .05; if (it) { goc += k * .3; ve(); } } };
  document.addEventListener('visibilitychange', () => batDau()); return true;
}
/* ánh phản chiếu: chính bầu trời của giờ đó cộng hai hộp đèn mềm */
function anhSang(gio) {
  const g = theoGio(MOC[gio], {}); if (!env[gio]) { const v = x => ({ value: x }), s = new THREE.Scene(); s.add(troi({ uT: v(7), uDinh: v(g.dinh), uGiua: v(g.giua), uChan: v(g.chan), uNang: v(g.nang), uDir: v(new THREE.Vector3(.4, .5, .8).normalize()), uManh: v(g.manh), uSao: v(0) })); const san = new THREE.Mesh(new THREE.CircleGeometry(120, 32), new THREE.MeshBasicMaterial({ color: gio === 'dem' ? '#3a2a4a' : '#e8bd9c' })); san.rotation.x = -Math.PI / 2; san.position.y = -6; s.add(san);
    const hop = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; hop('#ffffff', 7, -5, 13, 6, 12, 3.2); hop('#fff0d8', 4, -13, 4, 5, 2.2, 10); hop('#ffffff', 3, 13, 5, 4, 1.1, 11);
    const P = new THREE.PMREMGenerator(R); env[gio] = P.fromScene(s, .006, .1, 600).texture; P.dispose(); }
  canh.environment = env[gio]; canh.environmentIntensity = gio === 'dem' ? .95 : .8; nang.color.copy(g.nang); nang.intensity = gio === 'dem' ? 1.5 : 2.2; nen.color.copy(g.giua); nen.intensity = gio === 'dem' ? .9 : .6;
}
function ve() {
  if (!chu || !G) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (R.w !== w || R.h !== h) { R.w = w; R.h = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); }
  if (px === null) { goc += vt; vt *= .94; } xoay += -xoay * (it ? 1 : .07); const y = -.46 + goc + xoay + (it ? 0 : Math.sin(performance.now() / 1700) * .1); G.rotation.y = y; G.position.set(5.6 * Math.sin(y), 0, 5.6 * Math.cos(y));
  const { z, sx, sy } = chu; cam.fov = 2 * Math.atan(Math.tan(MAY.fov * Math.PI / 360) * z) * 180 / Math.PI; cam.aspect = w / h; cam.setViewOffset(w, h, -sx * w, sy * h, w, h); cam.position.set(0, MAY.xa * Math.sin(MAY.goc) + MAY.cao, MAY.xa * Math.cos(MAY.goc)); cam.lookAt(0, MAY.cao, 0); cam.updateProjectionMatrix(); R.render(canh, cam);
}
const vong = () => { if (!chu || document.hidden || !chu.thay) { chay = false; return; } ve(); requestAnimationFrame(vong); };
function batDau() { if (it) return ve(); if (!chay && chu) { chay = true; requestAnimationFrame(vong); } }
export const dungLai = () => chay = false;

/* tạo một khung xem: đặt(o) đổi kính, hien() giành máy vẽ khi vào tầm mắt */
export function Khung(host, coCanh) {
  const K = { host, thay: false, p: null, o: null, khoa: '', z: 1, sx: 0, sy: 0 }; DS.add(K);
  /* nền ảnh và máy 3D cùng một phép canh, nên thay nhau không bị nhảy */
  const canhKhung = () => { const w = host.clientWidth, h = host.clientHeight; if (!w) return; const a = w / h, san = host.id === 'skK'; K.z = Math.min(1.5, Math.max(1, 1.34 / a)); K.sx = san && a > 1.4 ? (a > 2.5 ? .05 : .09) : 0; /* khung rất rộng: phóng cả nền lẫn kính cho nền phủ kín */ K.z = Math.max(.6, Math.min(K.z, MAY.rong * MAY.tl / (a * (1 + 2 * K.sx) * 1.01))); K.sy = san && a > 1.4 ? .06 : 0; const H = h * MAY.rong / K.z, W = H * MAY.tl; host.style.backgroundSize = `${W}px ${H}px`; host.style.backgroundPosition = `${w / 2 - W / 2 + K.sx * w}px ${h / 2 - H / 2 - K.sy * h}px`; const p = h / K.z; Object.assign(anh.style, { height: p + 'px', top: h / 2 - p / 2 - K.sy * h + 'px', left: w / 2 + K.sx * w + 'px' }); if (chu === K && it) ve(); };
  const anh = document.createElement('img'); anh.className = 'p'; anh.alt = ''; host.append(anh); new ResizeObserver(canhKhung).observe(host);
  const dung = lao => { if (!K.p || !K.thay || hong || !coCanh() || !khoi()) return; if (chu !== K) { chu?.host.classList.remove('co3'); chu = K; host.append(cv); R.w = 0; } const k = K.p.f + JSON.stringify([K.o.s, K.o.c, K.o.l, K.o.z]); if (k !== K.khoa || dau !== K) { const moi = dau !== K || !K.khoa.startsWith(K.p.f); K.khoa = k; dau = K; anhSang(GIO_MON[K.p.f]); if (G) { canh.remove(G); G.traverse(x => x.geometry?.dispose()); } const g = dungKinh(K.o, K.p.fin), i = new THREE.Group(); i.add(g); g.position.y = -g.userData.yb; i.rotation.x = -g.userData.tilt; G = new THREE.Group(); G.add(i); canh.add(G); if (moi) { goc = vt = 0; xoay = lao === false ? 0 : -1.9; } else xoay = .3; } host.classList.add('co3'); batDau(); };
  K.dat = (p, o) => { K.p = p; K.o = o; host.style.setProperty('--nenanh', `url(../g4/nen-${GIO_MON[p.f]}.webp)`.replace('../', '')); const s = `g4/k-${p.f}.webp`; if (!anh.src.endsWith(s)) anh.src = s; if (chu === K && dau !== K) host.classList.remove('co3'); clearTimeout(K.hen); K.hen = setTimeout(dung, 30); };
  K.bat = v => { K.thay = v; if (v) dung(); else if (chu === K) host.classList.remove('co3'); };
  K.ve = ve; return K;
}
export const veAnh = () => { ve(); return cv; };
