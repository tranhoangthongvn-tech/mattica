/* Mốc thời gian, camera, cuộn, vòng vẽ, tự hạ tải */
import * as THREE from 'three';
import { kep, tron, muot, theoCong, muotHai } from './nen.js';
import { khoiChu, vatLieuChu, CHAN } from './logo.js';
import { theoGio, troi, cat, be, pho, coDua, Ho } from './canh.js';
import { vuon, buiNang } from './hoa.js';
import { dungBuom } from './buom.js';
import { dungQuay, buomChinh, DAI, DAU as TAM } from './quay.js';
import { saigon, troiThuyen } from './saigon.js';
import { dungKinh } from './kinh.js';
import { COLORS, P, own } from './dulieu.js';
import { HauKy } from './hauky.js';
import { TRONG, moTrong } from './trong.js';
import { tachChu } from './chu.js';

const $ = i => document.getElementById(i), A = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), DUNG = Q.has('p'), it = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cham = matchMedia('(pointer:coarse)').matches, nhe = cham || innerWidth < 760 || !!navigator.connection?.saveData;

/* ---------- CÁC CHƯƠNG: khoảng hiện chữ và điểm dừng ---------- */
export const CHUONG = [[-1, .125], [.205, .365], [.462, .575], [.62, .74], [.825, .935]], NGHI = [0, .285, .52, .69, .9];
const PCUA = { gong: .285, ram: .52, mau: .69, chon: .9 };

/* ---------- CAMERA: [p, máy x y z, nhìn x y z, góc, dời ống kính x y] ---------- */
const NGANG = [
  [0, -2.6, 1.8, 21, .1, 2.3, 0, 33, -.04, -.32],
  [.10, -4.2, 2, 20, .1, 2.3, 0, 33, -.06, -.30],
  [.165, -8.4, 1.9, 9.6, -2.6, 1.6, 0, 36, -.06, -.06],
  [.225, -7.6, 3.1, 15.4, -.6, 1.8, 0, 35, -.22, -.22],
  [.285, -5.6, 2.9, 17, 0, 2, 0, 35, -.26, -.24],
  [.355, -2.4, 3.2, 16.4, 0, 2, 0, 36, -.22, -.20],
  [.415, 2.2, 1.7, 9.8, .8, 2.1, 0, 42, -.04, -.04],
  [.47, 6, 2, 16.6, .3, 2.9, 0, 39, -.20, -.12],
  [.53, 7.2, 2.3, 18.4, .3, 3.1, 0, 39, -.22, -.12],
  [.598, 7.6, 2.4, 13.4, 1.4, 1.9, 0, 36, -.14, -.12],
  [.64, 6.2, 2.5, 16.6, .4, 2, 0, 35, -.26, -.22],
  [.69, 4.4, 2.5, 17.6, .2, 2, 0, 35, -.28, -.24],
  [.735, 2.6, 2.4, 16.8, 0, 2, 0, 35, -.24, -.22],
  [.782, -1.8, 1.4, 10.8, -.8, 1.9, 0, 38, 0, -.06],
  [.835, -3.6, 1.6, 18.2, 0, 2.2, 0, 36, -.22, -.24],
  [.90, -3.2, 1.6, 20.5, 0, 2.3, 0, 35, -.24, -.26],
  [1, 0, 4.5, 27, 0, 2.4, 0, 35, 0, 0]];
const DOC = [
  [0, -3.5, 2.2, 28, 0, 2.6, 0, 46, 0, -.14],
  [.10, -6, 2.6, 27.5, 0, 2.4, 0, 46, 0, -.14],
  [.165, -8, 2.4, 15, -1.6, 1.8, 0, 48, 0, -.10],
  [.225, -7.4, 4, 21.5, 0, 1.6, 0, 47, 0, -.32],
  [.285, -6, 4, 22.5, 0, 1.6, 0, 47, 0, -.34],
  [.355, -1, 3.8, 24, 0, 2, 0, 47, 0, -.28],
  [.415, 3, 2.2, 15, .6, 2.4, 0, 49, 0, -.10],
  [.46, 6, 2.6, 26, 0, 3.4, 0, 47, 0, -.26],
  [.53, 7, 2.6, 26, 0, 3.4, 0, 47, 0, -.26],
  [.61, 6, 3.4, 24, 0, 2, 0, 47, 0, -.30],
  [.69, 4, 3.4, 23, 0, 1.7, 0, 47, 0, -.34],
  [.735, 2, 3, 24, 0, 2, 0, 47, 0, -.28],
  [.782, -1.6, 1.8, 16, -.6, 2.2, 0, 48, 0, -.12],
  [.90, -3, 2, 27, 0, 2.6, 0, 47, 0, -.30],
  [1, 0, 5, 36, 0, 2.6, 0, 47, 0, 0]];
/* góc máy ở từng cửa bên trong, tấm ảnh trồi lên cạnh logo */
const CUA = {
  gong: { n: [1.6, 2.5, 19, 1.9, 2.3, 2, 34, -.02, -.2], d: [5, 2.9, 21.5, 5.8, 2.3, 3, 38, 0, -.30] },
  ram: { n: [2.6, 2, 19.4, 1.9, 2.45, 2, 34, -.02, -.19], d: [6.4, 2.6, 21.5, 5.8, 2.4, 3, 38, 0, -.30] },
  mau: { n: [.2, 2.6, 20.8, 2, 2.2, 2, 34, -.03, -.2], d: [4.4, 2.8, 26, 5, 2, 3, 38, 0, -.30] },
  chon: { n: [1.2, 1.8, 19.2, 1.8, 2.4, 2, 34, -.02, -.19], d: [5, 2.4, 21.5, 5.8, 2.4, 3, 38, 0, -.30] },
};

/* ---------- DỰNG CẢNH ---------- */
const san = $('san'); let R;
try { R = new THREE.WebGLRenderer({ canvas: san, antialias: false, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('phang'); }
const U = { uT: { value: 0 }, uDinh: { value: new THREE.Color() }, uGiua: { value: new THREE.Color() }, uChan: { value: new THREE.Color() }, uNang: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3() }, uManh: { value: 3 }, uSang: { value: 1 }, uSao: { value: 0 }, uDem: { value: 0 }, uPho: { value: 0 }, uPx: { value: 900 },
  uCo: { value: 0 }, uKinh: { value: 0 }, uSon: { value: 0 }, uTuong: { value: 0 }, uDen: { value: 0 }, uMau: { value: ['do', 'mat', 'vang', 'sua', 'dao', 'hong', 'tim', 'lam', 'xanh', 'bac', 'den'].map(k => new THREE.Color(COLORS[k][1])) }, uMoc: { value: 0 }, uRut: { value: 0 }, uBay: { value: 0 }, uDi: { value: 0 }, uBung: { value: 1 }, uTan1: { value: 1 }, uChuot: { value: new THREE.Vector3(0, -50, 0) } };

let tp, canh, cam, ho, hk, nang, nen, chu, vatChu, hoa, bay, buom, bui, tamAnh = {}, KINH = [], pm, moiTruong, envP = -9, envCanh;
const DO = [['man', -1, .165], ['ong', .165, .40], ['cam', .40, .60], ['keo', .60, .765], ['pho', .765, 2]];

function dung() {
  R.setClearColor('#bfe3d3'); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = false;
  canh = new THREE.Scene(); canh.fog = new THREE.FogExp2('#ffffff', .0072); cam = new THREE.PerspectiveCamera(35, 1, .2, 700);
  const bd = be(); if (Q.has('khong')) bd.dia(); canh.add(troi(U), cat(U, nhe), bd, pho(U, nhe), coDua(U, nhe)); tp = saigon(U, nhe, innerWidth / innerHeight < .8); canh.add(tp);
  vatChu = vatLieuChu(U); chu = new THREE.Mesh(khoiChu(true), vatChu); chu.position.y = CHAN; chu.castShadow = chu.receiveShadow = true; canh.add(chu);
  hoa = vuon(khoiChu(false), U, nhe); canh.add(hoa.G); buom = dungBuom(hoa.diem, U, nhe); canh.add(buom.G); bay = buom.bay; bui = buiNang(U, nhe); bui.layers.set(1); canh.add(bui);
  nang = new THREE.DirectionalLight('#fff', 3); nang.castShadow = true; nang.shadow.mapSize.set(nhe ? 1024 : 2048, nhe ? 1024 : 2048); Object.assign(nang.shadow.camera, { left: -13, right: 13, top: 11, bottom: -9, near: 1, far: 70 }); nang.shadow.bias = -.0004; nang.shadow.normalBias = .03; nang.shadow.radius = 5; canh.add(nang, nang.target);
  nen = new THREE.HemisphereLight('#fff', '#fff', 1); canh.add(nen);
  for (const [f, a, b] of DO) { const p = P.find(p => p.f === f), g = dungKinh(own(p), p.fin), i = new THREE.Group(); g.position.y = -g.userData.yb; i.add(g); i.scale.setScalar(.405); canh.add(i); const k = { f, a, b, g: i, trong: g }; if (f === 'keo') { const m0 = g.children[0].material, m = m0.clone(); g.traverse(x => { if (x.material === m0) x.material = m; }); k.son = m; } KINH.push(k); }
  /* tấm ảnh người đeo, trồi lên từ mặt hồ khi vào bên trong */
  const tl = new THREE.TextureLoader(), khung = new THREE.MeshStandardMaterial({ color: '#fff3e4', roughness: .5 });
  for (const [t, f, w, h, x, z, ry, cx, k] of [['gong', 'ng-ong', 4.1, 4.9, 6.1, 5, -.16, .49, 1.25], ['ram', 'n-bia', 4.1, 4.9, 6.1, 5, .02, .655, 1.791], ['mau', 'n-nhom', 5.7, 4.2, 6.4, 5, -.2, .5, 1.791], ['chon', 'ng-may', 4.1, 4.9, 6.1, 5, -.16, .5, 1.25]]) {
    const bo = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
    const G = new THREE.Group(), K = new THREE.Mesh(new THREE.ExtrudeGeometry(bo(w + .26, h + .26, .3), { depth: .16, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 10 }), khung); K.position.z = -.2; K.castShadow = true;
    const g = new THREE.ShapeGeometry(bo(w, h, .22), 10), p = g.attributes.position, uv = g.attributes.uv, kh = Math.min(1, w / h / k); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * kh + cx; uv.setXY(i, kep(u), kh < 1 || w / h <= k ? p.getY(i) / h + .5 : p.getY(i) / h * (k / (w / h)) + .5); }
    const m = new THREE.MeshBasicMaterial({ color: '#ddd', fog: false }), I = new THREE.Mesh(g, m); I.position.z = .02; G.add(K, I); G.position.set(x, -8, z); G.rotation.y = ry; G.visible = false; canh.add(G); tamAnh[t] = { G, m, f, h, len: 0, tai: false };
  }
  tamAnh.nap = t => { const a = tamAnh[t]; if (!a || a.tai) return; a.tai = true; tl.load(`g4/${a.f}.webp`, x => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; a.m.map = x; a.m.needsUpdate = true; ban = true; }); };
  ho = new Ho(U, nhe ? .4 : .5); canh.add(ho.luoi); hk = new HauKy(U, nhe ? 2 : 4);
  pm = new THREE.PMREMGenerator(R); envCanh = new THREE.Scene(); const t2 = troi({ ...U, uSao: { value: 0 } }); envCanh.add(t2); const san2 = new THREE.Mesh(new THREE.CircleGeometry(200, 32), new THREE.MeshBasicMaterial({ color: '#e9b48c' })); san2.rotation.x = -Math.PI / 2; san2.position.y = -14; envCanh.add(san2); envCanh.san = san2;
}

/* ---------- KÍCH THƯỚC ---------- */
let RW = 0, RH = 0, net = 1, ban = true;
function co() {
  const w = san.clientWidth, h = san.clientHeight; if (!w || !R) return; const tran = nhe ? 1.8e6 : 3.4e6, d = Math.min(devicePixelRatio || 1, nhe ? 2 : 1.75, Math.sqrt(tran / (w * h))) * net, a = Math.round(w * d), b = Math.round(h * d);
  if (a === RW && b === RH) return; RW = a; RH = b; R.setPixelRatio(1); R.setSize(a, b, false); hk.co(a, b); ho.co(a, b); cam.aspect = w / h; U.uPx.value = b * 1.7; ban = true;
}

/* ---------- TRẠNG THÁI ---------- */
export const TT = { p: 0, dich: 0, chay: false, vao: 0, vaoTu: 0, vaoDen: 0, vaoT0: -1, tan: 0 };
let cx = 0, ngh = 0, bongCu = 0; const QM = { on: false, t: 0, w: 1, bo: false, khoa: '', d: null }, HTML = document.documentElement;
export function batQuay() { if (!R || it || DUNG) return; Object.assign(QM, { on: true, t: 0, w: 1, bo: false }); HTML.classList.add('quay'); }
export function boQuay() { if (!QM.on || QM.bo) return; if (QM.t > DAI - 1.2) return; QM.bo = true; QM.w = 1; HTML.classList.remove('quay'); }
function ketQuay() { QM.on = QM.bo = false; HTML.classList.remove('quay'); }
let g = {}, tm = 0, mx = 0, my = 0, ex = 0, ey = 0, pv = -1, tia = new THREE.Raycaster(), mp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), mz = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.6), vt = new THREE.Vector3(), nangMH = new THREE.Vector2(), c1 = new THREE.Color(), camIn = null;
const kinhMau = Object.entries(COLORS).filter(([, v]) => !v[2]).map(([, v]) => new THREE.Color(v[1]));

export function vaoTrong(on, nhanh) { TT.vaoTu = TT.vao; TT.vaoDen = on ? 1 : 0; TT.vaoT0 = nhanh || it ? -2 : performance.now(); if (TT.vaoT0 === -2) TT.vao = TT.vaoDen; }

function capNhat(t, dt) {
  /* thời gian trong cảnh */
  if (!DUNG && !it) tm += dt; U.uT.value = DUNG ? +(Q.get('t') || 7) + +(Q.get('quay') || 0) : it ? 7 : tm;
  if (TT.vaoT0 > 0) { const k = kep((t - TT.vaoT0) / (TT.vaoDen ? 1500 : 1300)); TT.vao = tron(TT.vaoTu, TT.vaoDen, muotHai(k)); if (k === 1) TT.vaoT0 = -1; }
  const pc = TRONG.mo ? PCUA[TRONG.canh] : null;
  if (DUNG) TT.p = +Q.get('p'); else if (pc !== null) { TT.p = TRONG.phu || TRONG.nhay || it ? pc : TT.p + (pc - TT.p) * (1 - Math.exp(-dt * 3.2)); } else TT.p += (TT.dich - TT.p) * (1 - Math.exp(-dt * (it ? 60 : 4.2)));
  const p = TT.p;
  /* biến đổi */
  U.uCo.value = muot(.165, .365, p); U.uMoc.value = kep((p - .165) / .20); U.uRut.value = kep((p - .415) / .16);
  U.uKinh.value = kep((p - .43) / .13); U.uBay.value = kep((p - .415) / .17); U.uDi.value = kep((p - .60) / .11);
  U.uSon.value = kep((p - .595) / .088); U.uTuong.value = kep((p - .755) / .085); U.uDen.value = kep((p - .785) / .14); const dem = muot(.80, .90, p); U.uDem.value = dem; U.uPho.value = muot(.77, .90, p);
  hoa.G.visible = U.uMoc.value > 0 && U.uRut.value < 1; bay.visible = U.uDi.value < 1;
  /* cú máy mở đầu */
  if (QM.on && !DUNG) { QM.t += dt; if (QM.t >= DAI + .4) ketQuay(); } if (QM.bo && (QM.w -= dt / 1.5) <= 0) ketQuay();
  U.uBung.value = QM.on ? muot(2.2, 5, QM.t) : 1; U.uTan1.value = QM.on ? kep((QM.t - 8.6) / 3.8) : 1; if (QM.bo) U.uTan1.value = Math.max(U.uTan1.value, 1 - QM.w);
  buom.chinh.visible = p < .5; if (buom.chinh.visible) { buomChinh(QM.on ? QM.t : 99, buom.V, U.uMat.value, cam.aspect < .8 ? 1.25 : 1); if (p > .40) { const e = muot(.40, .49, p); buom.V.uBayC.value = kep(e * 8); buom.V.uViTri.value.x += e * 7; buom.V.uViTri.value.y += e * 5; buom.V.uCoC.value *= 1 - e; buom.V.uHuong.value.set(.8, .5, .2); } }
  /* giờ */
  theoGio(p, g); U.uDinh.value.copy(g.dinh); U.uGiua.value.copy(g.giua); U.uChan.value.copy(g.chan); U.uNang.value.copy(g.nang); U.uDir.value.copy(g.dir); U.uManh.value = g.manh; U.uSao.value = g.sao; U.uSang.value = tron(1, .22, dem) * tron(1, .8, muot(.7, .8, p));
  canh.fog.color.copy(g.chan).lerp(g.giua, .25); nang.color.copy(g.nang); nang.intensity = g.manh; const cao = Math.max(g.dir.y, .24); vt.copy(g.dir).setY(cao); if (g.dir.z < 0) vt.z = g.dir.z * -.75 + .12; vt.normalize(); nang.position.copy(vt).multiplyScalar(32);
  { const gan = QM.on ? 1 - muot(2, 3.3, QM.t) : 0; if (gan !== bongCu) { bongCu = gan; const k = tron(1, .11, gan), s = nang.shadow.camera; Object.assign(s, { left: -13 * k, right: 13 * k, top: 11 * k, bottom: -9 * k }); s.updateProjectionMatrix(); } nang.target.position.copy(TAM).multiplyScalar(gan); nang.position.add(nang.target.position); nang.target.updateMatrixWorld(); }
  nen.color.copy(g.giua).lerp(g.dinh, .3).lerp(c1.set('#fff'), .35); nen.groundColor.copy(g.chan).lerp(c1.set('#ffc9a0'), .5); nen.intensity = g.nen * 1.35;
  if (Math.abs(p - envP) > (nhe ? .04 : .02)) { envP = p; envCanh.san.material.color.set('#e9b48c').multiplyScalar(U.uSang.value); const e = pm.fromScene(envCanh, 0, .1, 600); moiTruong?.dispose(); moiTruong = e; canh.environment = e.texture; } canh.environmentIntensity = tron(.72, .55, dem);
  /* kính trên logo */
  for (const k of KINH) { const q0 = QM.on && k.a < 0 ? Math.max(muot(8.9, 10.9, QM.t), QM.bo ? 1 - QM.w : 0) : 1, v = muot(k.a, k.a + .045, p) * (1 - muot(k.b - .04, k.b, p)) * kep(q0 * 3), a = k.a < 0 ? q0 : muot(k.a, k.a + .055, p), b = muot(k.b - .045, k.b, p); k.g.visible = v > .002; if (!k.g.visible) continue; const s = .405 * (.35 + .65 * v), nh = Math.sin(U.uT.value * .9) * .05; k.g.scale.setScalar(s); k.g.position.set(.62, CHAN + 2.5 + (1 - a) * 4.4 + b * 4.4 + nh, .55); k.g.rotation.set(-.10 + (1 - a) * .7, -.16 + Math.sin(U.uT.value * .43) * .07 + (1 - a) * -4.2 + b * 4.2, .03);
    if (k.son) { const q = U.uT.value * .42 % kinhMau.length, i = q | 0; k.son.color.copy(kinhMau[i]).lerp(kinhMau[(i + 1) % kinhMau.length], muot(.72, 1, q - i)); } }
  /* tấm ảnh */
  for (const t in PCUA) { const a = tamAnh[t], d = TRONG.mo && TRONG.canh === t && TT.vao > .15 ? 1 : 0; if (TRONG.mo && TRONG.canh === t) tamAnh.nap(t); const l0 = a.len; a.len = DUNG || it ? d : a.len + (d - a.len) * (1 - Math.exp(-dt * (d ? 2.6 : 7))); if (d && l0 < .06 && a.len >= .06) for (let i = -1; i < 2; i++) ho.cham(a.G.position.x + i * 1.4, a.G.position.z, U.uT.value + .1 + Math.abs(i) * .15, 1.6); a.G.visible = a.len > .01; a.G.position.y = tron(-a.h * .75, a.h / 2 + .12 + Math.sin(U.uT.value * .7) * .03, a.len); a.m.color.setScalar(tron(.92, .74, dem)); }
  /* camera */
  const doc = kep((1.05 - cam.aspect) / .4), n = theoCong(NGANG, p), d = doc > 0 ? theoCong(DOC, p) : n, c = n.map((v, i) => tron(v, d[i], doc));
  if (doc < .01) c[7] -= .24 * muot(1.8, 2.05, cam.aspect) * (1 - muot(2.4, 3, cam.aspect)) * (1 - muot(.10, .165, p)); /* cửa sổ thấp và rộng: chữ 3D nhường chỗ cho tiêu đề */
  if (TT.vao > 0) { const q = CUA[TRONG.canh] || CUA.gong, e = q.n.map((v, i) => tron(v, q.d[i], doc)); if (!camIn || TRONG.nhay || TRONG.phu || DUNG || it) camIn = e; else camIn = camIn.map((v, i) => v + (e[i] - v) * (1 - Math.exp(-dt * 3))); for (let i = 0; i < 9; i++) c[i] = tron(c[i], camIn[i], TT.vao); c[1] += TRONG.troi * 1.1 * TT.vao; c[4] += TRONG.troi * .5 * TT.vao; }
  if (!DUNG && !it) { ex += (mx - ex) * (1 - Math.exp(-dt * 2.6)); ey += (my - ey) * (1 - Math.exp(-dt * 2.6)); } const hw = 1.78 / Math.max(cam.aspect, .1), lui = doc < .01 && cam.aspect < 1.78 ? Math.min(1.35, Math.pow(hw, .75)) : doc > 0 ? kep(.56 / cam.aspect, .85, 1.25) : 1;
  for (let i = 0; i < 3; i++) c[i] = c[i + 3] + (c[i] - c[i + 3]) * lui; let ng = kep((c[0] - cx) / Math.max(dt, .008) * -.0032, -.05, .05), nhoe = 0; cx = c[0]; ngh += ((QM.on || TT.vao > 0 || DUNG || it ? 0 : ng) - ngh) * (1 - Math.exp(-dt * 3));
  if (QM.on) { /* cú máy mở đầu trộn vào khung cuộn theo góc quay quanh chữ, không bao giờ xuyên qua chữ */
    const khoa = cam.aspect.toFixed(3); if (QM.khoa !== khoa) { QM.khoa = khoa; QM.d = dungQuay(c.slice(), doc > .5 ? 1.55 : Math.max(1, Math.pow(1.6 / cam.aspect, .6)), doc * 9); }
    const q = QM.d(Math.min(QM.t, DAI)), w = QM.bo ? muotHai(kep(QM.w)) : 1;
    if (w < 1) { let a0 = Math.atan2(q[0], q[2]), a1 = Math.atan2(c[0], c[2]), da = a1 - a0; da -= Math.round(da / 6.28318) * 6.28318; const r = tron(Math.hypot(c[0], c[2]), Math.hypot(q[0], q[2]), w), g = a0 + da * (1 - w), y = tron(c[1], q[1], w); for (let i = 3; i < 9; i++) c[i] = tron(c[i], i < 7 ? q[i] : q[i + 1], w); c[0] = Math.sin(g) * r; c[1] = y; c[2] = Math.cos(g) * r; }
    else for (let i = 0; i < 9; i++) c[i] = i < 7 ? q[i] : q[i + 1];
    ngh = q[7] * w; nhoe = q[10] * w; const m = w * (1 - muot(DAI - 2.5, DAI, QM.t)); c[0] += ex * .9 * (1 - m); c[1] -= ey * .35 * (1 - m); } else { c[0] += ex * .9; c[1] -= ey * .35; }
  cam.position.set(c[0], Math.max(.7, c[1]), c[2]); cam.fov = c[6]; cam.lookAt(c[3], c[4], c[5]); cam.rotateZ(ngh); cam.updateProjectionMatrix(); U.uMat.value.copy(cam.position); hk.nhoe1 = nhoe; hk.net = cam.position.distanceTo(vt.set(c[3], c[4], c[5])); if (QM.on) hk.net = tron(cam.position.distanceTo(buom.V.uViTri.value), hk.net, muot(2.1, 2.8, QM.t)); /* kéo nét từ con bướm sang chữ */ cam.projectionMatrix.elements[8] = c[7]; cam.projectionMatrix.elements[9] = c[8]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
  if (Q.has('khong')) { const M = { xa: 38, goc: .125, cao: 2.3, ti: .405 }, az = +Q.get('khong'); cam.fov = 2 * Math.atan(Math.tan(12 * Math.PI / 180) * 1.9) * 180 / Math.PI; cam.position.set(M.xa * Math.cos(M.goc) * M.ti * Math.sin(az), (M.xa * Math.sin(M.goc) + M.cao) * M.ti + CHAN, M.xa * Math.cos(M.goc) * M.ti * Math.cos(az)); cam.lookAt(0, M.cao * M.ti + CHAN, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  troiThuyen(tp.thuyen, U.uT.value);
  /* chuột chạm hoa và nước */
  if (pv > 0 && !DUNG) { pv -= dt; tia.setFromCamera(vt.set(mx * 2, -my * 2, 0), cam); if (tia.ray.intersectPlane(mz, vt) && vt.y > 0 && Math.abs(vt.x) < 7.5) U.uChuot.value.lerp(vt, .3); else U.uChuot.value.y -= .5; if (tia.ray.intersectPlane(mp, vt) && vt.distanceTo(cam.position) < 40 && U.uT.value - (capNhat.g || 0) > .45) { capNhat.g = U.uT.value; ho.cham(vt.x, vt.z, U.uT.value, .55); } }
  vt.copy(g.dir).multiplyScalar(300).add(cam.position).project(cam); nangMH.set(vt.x * .5 + .5, vt.y * .5 + .5); const truoc = vt.z < 1 && Math.abs(vt.x) < 1.6 && Math.abs(vt.y) < 1.6;
  hk.cuoi.uniforms.uTan.value = Math.max(TT.tan, TRONG.mo || DUNG && p < .965 ? 0 : muot(.965, .992, p));
  return truoc ? (1 - .75 * Math.min(1, nhoe * 1.5)) * (QM.on ? .6 : 1) * tron(.5, .2, dem) * muot(1.6, 1, Math.max(Math.abs(vt.x), Math.abs(vt.y))) : 0;
}
function ve(k) { ho.ve(R, canh, cam); cam.layers.enable(1); hk.ve(R, canh, cam, nangMH, k); }

/* ---------- CHỮ TỪNG CHƯƠNG ---------- */
const KHOI = A('.chuong'), CHAM = A('.cham button'); let dang = -1;
function chuChuong() { const p = TT.p, on = TRONG.mo || TT.vao > .05 || HTML.classList.contains('quay') ? -2 : CHUONG.findIndex(c => p >= c[0] && p <= c[1]); if (on !== dang) { dang = on; HTML.classList.toggle('khong-chu', on === -1); KHOI.forEach((e, i) => { e.classList.toggle('hien', i === on); e.inert = i !== on; }); } const gan = NGHI.reduce((a, v, i) => Math.abs(v - p) < Math.abs(NGHI[a] - p) ? i : a, 0); CHAM.forEach((e, i) => e.setAttribute('aria-current', i === gan)); $('cuoi').classList.toggle('hien', !TRONG.mo && p > .985); $('cuoi').inert = TRONG.mo || p <= .985; document.documentElement.classList.toggle('het', !TRONG.mo && p > .975); }

/* ---------- CUỘN ---------- */
const DUONG = $('duong'), dai = () => DUONG.offsetHeight - innerHeight; let khoa = 0;
const docCuon = () => { if (!TRONG.mo && !khoa) TT.dich = kep(scrollY / dai()); };
export function toi(p, nhanh) { TT.chay = false; TT.dich = p; if (nhanh) TT.p = p; khoa = 1; scrollTo(0, p * dai()); requestAnimationFrame(() => requestAnimationFrame(() => khoa = 0)); }
addEventListener('scroll', docCuon, { passive: true });
let chay0 = 0; export function tuChay(on) { TT.chay = on; $('tc').setAttribute('aria-pressed', on); $('tc').querySelector('span').textContent = on ? 'Dừng' : 'Tự chạy'; if (on && TT.dich > .97) toi(0, true), TT.chay = true; }
for (const k of ['wheel', 'touchstart', 'keydown']) addEventListener(k, e => { if (TT.chay && !(e.target.closest?.('#tc'))) tuChay(false); }, { passive: true });

addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.isPrimary) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; pv = 1.2; if (cham) mx = my = 0; } }, { passive: true });

/* ---------- VÒNG VẼ ---------- */
let t0 = 0, dem = 0, tong = 0, muc = 0, khoaVe = ''; const san_ = () => R && !document.hidden && !(TRONG.mo && TRONG.phu && TT.vaoT0 < 0) && !document.documentElement.classList.contains('chitiet');
function vong(t) {
  requestAnimationFrame(vong); const dt = Math.min(.8, (t - t0) / 1000 || .016); t0 = t;
  if (TT.chay) { TT.dich = Math.min(1, TT.dich + dt / 48); khoa = 1; scrollTo(0, TT.dich * dai()); khoa = 0; if (TT.dich >= 1) tuChay(false); }
  chuChuong(); if (!san_()) { dem = tong = 0; return; }
  if (it) { const k = [TRONG.mo, TRONG.canh, TT.vao, TT.dich, TRONG.troi.toFixed(2)].join(); if (k === khoaVe && !ban && !TRONG.nhay) return; khoaVe = k; } ban = false;
  co(); const k = capNhat(t, Math.min(dt, .1)); ve(k); TRONG.nhay = false;
  /* tự hạ tải */
  if (dt < .4 && t > 2500) { tong += dt * 1000; if (++dem === 50) { const tb = tong / 50; dem = tong = 0; if (tb > 23 && muc < 5) { muc++; if (muc === 1) { hoa.G.children[0].count = hoa.G.children[0].count * .55 | 0; ho.ti *= .7; ho.co(RW, RH); } else if (muc === 2) { nang.shadow.mapSize.set(1024, 1024); nang.shadow.map?.dispose(); nang.shadow.map = null; } else { net = Math.max(nhe ? .85 : .6, net * .85); } } } }
}

/* ---------- KHỞI ĐỘNG ---------- */
A('.chu').forEach(tachChu);
if (R) try { dung(); } catch (e) { console.error(e); R = null; document.documentElement.classList.add('phang'); }
export const coCanh = () => !!R;
moTrong({ vaoTrong, toi, NGHI, TT, DUNG, it, coCanh });
$('tc').onclick = () => tuChay(!TT.chay); CHAM.forEach((b, i) => b.onclick = () => { TT.chay && tuChay(false); it ? toi(NGHI[i], true) : scrollTo({ top: NGHI[i] * dai(), behavior: 'smooth' }); });
$('lai').onclick = () => { toi(0, true); batQuay(); $('tc').focus({ preventScroll: true }); }; $('boQua').onclick = boQuay; $('lgo').addEventListener('click', () => { if (!TRONG.mo && TT.dich < .05 && !QM.on) { toi(0, true); batQuay(); } });
for (const k of ['wheel', 'touchmove']) addEventListener(k, boQuay, { passive: true }); addEventListener('keydown', e => { if (['Escape', ' ', 'ArrowDown', 'PageDown', 'End', 'Enter'].includes(e.key)) boQuay(); }); addEventListener('hashchange', () => { if (location.hash !== '#mattica') boQuay(); });
docCuon(); TT.p = TT.dich;
if (R) {
  co(); addEventListener('resize', () => { ban = true; });
  if (DUNG) { if (Q.has('quay')) { QM.on = true; QM.t = +Q.get('quay'); HTML.classList.add('quay'); } if (Q.get('trong')) { TRONG.mo = true; TRONG.canh = Q.get('trong'); TT.vao = 1; tamAnh.nap(TRONG.canh); } if (Q.has('khong')) { chu.visible = false; KINH.forEach(k => k.b = -9); hoa.G.scale.setScalar(0); buom.G.scale.setScalar(0); tamAnh.x = 1; } window.__ve = () => { co(); ve(capNhat(0, .016)); chuChuong(); return true; }; buom.nap.then(() => { __ve(); setTimeout(() => { __ve(); window.__xong = 1; }, 600); }); chuChuong(); document.documentElement.classList.add('san'); }
  else { capNhat(0, .016); const xong = () => { if (TT.p < .02 && !TRONG.mo) batQuay(); document.documentElement.classList.add('san'); requestAnimationFrame(vong); }; const kn = KINH.map(k => k.g.visible), hv = hoa.G.visible, bv = bay.visible; KINH.forEach(k => k.g.visible = true); hoa.G.visible = bay.visible = true; for (const t in PCUA) tamAnh[t].G.visible = true;
    const sau = () => { KINH.forEach((k, i) => k.g.visible = kn[i]); hoa.G.visible = hv; bay.visible = bv; for (const t in PCUA) tamAnh[t].G.visible = false; xong(); }; R.setRenderTarget(hk.rt); const q = R.compileAsync ? R.compileAsync(canh, cam) : Promise.resolve(); R.setRenderTarget(null); Promise.race([Promise.all([q, buom.nap]), new Promise(r => setTimeout(r, 6000))]).then(sau, sau); }
} else { document.documentElement.classList.add('san'); const l = () => { TT.p = TT.dich; chuChuong(); const i = TRONG.mo ? ['', 'gong', 'ram', 'mau', 'chon'].indexOf(TRONG.canh) : CHUONG.findIndex(c => TT.p <= c[1] + .03); document.documentElement.style.setProperty('--canh', `url(g4/canh-${i < 0 ? 4 : i}.webp)`); requestAnimationFrame(l); }; l(); }
