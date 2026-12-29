/* Trung tâm Sài Gòn nhìn từ Bến Nhà Rồng, trái sang phải: IFC One, Bitexco, Renaissance, Mê Linh Point,
   Times Square, Hilton, Vietcombank; xa bên phải là Landmark 81. Sau lưng máy quay là Bến Nhà Rồng.
   Dựng bằng khối, không gắn bảng hiệu. 1 đơn vị xấp xỉ 15 m. */
import * as THREE from 'three';
import { GLSL_NHIEU, gieo, muot, tron } from './nen.js';

const C = h => new THREE.Color(h);
/* loại mặt đứng: 0 trơn, 1 kính nẹp đứng, 2 kính vân ngang, 3 cửa sổ ô, 4 kính đan chéo, 5 dải đèn, 6 kính LED */
class Khoi {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.l = []; this.dx = 0; this.dz = 0; this.xoay = 0; this.k = 1; }
  dat(x, z, g = 0, k = 1) { this.k = k; this.dx = x; this.dz = z; this.xoay = g; return this; }
  _d(v, n, u, c, l) { const s = Math.sin(this.xoay), k = Math.cos(this.xoay); const e = this.k; this.p.push((v.x * k + v.z * s) * e + this.dx, v.y * e, (-v.x * s + v.z * k) * e + this.dz); this.n.push(n.x * k + n.z * s, n.y, -n.x * s + n.z * k); this.u.push(u[0], u[1]); this.c.push(c.r, c.g, c.b); this.l.push(l); }
  /* nối các vòng cắt ngang thành khối; vong: [y, [[x,z],...]] */
  noi(vong, mau, loai, { tron: em = false, nap = true, mauNap = '#e9e3da' } = {}) {
    const c = C(mau), cn = C(mauNap), m = vong[0][1].length, V = vong.map(([y, q]) => q.map(([x, z]) => new THREE.Vector3(x, y, z))), dai = [0]; let r = vong.reduce((a, b) => { const d = q => { let s = 0; for (let i = 0; i < m; i++) s += Math.hypot(q[(i + 1) % m][0] - q[i][0], q[(i + 1) % m][1] - q[i][1]); return s; }; return d(b[1]) > d(a[1]) ? b : a; })[1];
    for (let i = 0; i < m; i++) dai.push(dai[i] + Math.hypot(r[(i + 1) % m][0] - r[i][0], r[(i + 1) % m][1] - r[i][1]));
    const N = []; for (let j = 0; j < V.length - 1; j++) { N.push([]); for (let i = 0; i < m; i++) { const a = V[j][i], b = V[j][(i + 1) % m], d = V[j + 1][i], e = V[j + 1][(i + 1) % m], n = b.clone().sub(a).add(e.clone().sub(d)).cross(d.clone().sub(a).add(e.clone().sub(b))).normalize(), t = a.clone().add(b).multiplyScalar(.5); const o = V[j].reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / m); if (n.dot(t.sub(o)) < 0) n.negate(); N[j].push(n); } }
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < m; i++) { const i2 = (i + 1) % m, nn = k => em ? N[j][k].clone().add(N[j][(k + m - 1) % m]).normalize() : N[j][i], a = V[j][i], b = V[j][i2], d = V[j + 1][i], e = V[j + 1][i2], n1 = nn(i), n2 = nn(i2), ua = [dai[i], a.y], ub = [dai[i + 1], b.y], ud = [dai[i], d.y], ue = [dai[i + 1], e.y], thuan = b.clone().sub(a).cross(d.clone().sub(a)).dot(N[j][i]) > 0;
      const T = thuan ? [[a, n1, ua], [b, n2, ub], [d, n1, ud], [b, n2, ub], [e, n2, ue], [d, n1, ud]] : [[a, n1, ua], [d, n1, ud], [b, n2, ub], [b, n2, ub], [d, n1, ud], [e, n2, ue]]; for (const [v, n, u] of T) this._d(v, n, u, c, loai); }
    if (nap) { const q = V.at(-1), o = q.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / m), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < m; i++) { const a = q[i], b = q[(i + 1) % m], T = a.clone().sub(o).cross(b.clone().sub(o)).y > 0 ? [o, a, b] : [o, b, a]; for (const v of T) this._d(v, up, [0, 0], cn, 0); } }
    return this;
  }
  hop(x, z, w, d, y0, y1, mau, loai, o) { const q = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]; return this.noi([[y0, q], [y1, q]], mau, loai, o); }
  tru(x, z, r, y0, y1, mau, loai, n = 16, r2 = r) { return this.noi([[y0, elip(x, z, r, r, n)], [y1, elip(x, z, r2, r2, n)]], mau, loai, { tron: true }); }
  xong() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aLoai', new THREE.Float32BufferAttribute(this.l, 1)); return g; }
}
const elip = (x, z, a, b, n) => Array.from({ length: n }, (_, i) => { const g = i / n * 6.28318; return [x + Math.cos(g) * a, z + Math.sin(g) * b]; });
const vat = (x, z, w, d, k) => { const a = w / 2, b = d / 2; return [[x - a + k, z - b], [x + a - k, z - b], [x + a, z - b + k], [x + a, z + b - k], [x + a - k, z + b], [x - a + k, z + b], [x - a, z + b - k], [x - a, z - b + k]]; };

/* ---------- TỪNG TOÀ ---------- */
const TOA = {
  bitexco(K) { /* búp sen: phình ở một phần ba, thon dần, đỉnh lệch phải; sân đỗ trực thăng nhô trái */
    const H = 18.5, R = [[0, .84], [.10, .93], [.22, .99], [.34, 1], [.48, .95], [.60, .86], [.70, .76], [.79, .64], [.87, .50], [.935, .34], [.975, .20], [1, .05]], v = [];
    for (let i = 0; i < R.length; i++) { const [t, r] = R[i]; v.push([t * H, elip(muot(.45, 1, t) * .95, 0, 1.95 * r, 1.45 * r, 36)]); }
    K.noi(v, '#4f9be0', 1, { tron: true, nap: false }); const y = H * .735;
    K.noi([[y - .55, elip(-1.15, .15, .35, .35, 24)], [y - .12, elip(-1.75, .15, 1.0, 1.0, 24)], [y, elip(-1.85, .15, 1.12, 1.12, 24)], [y + .1, elip(-1.85, .15, 1.12, 1.12, 24)]], '#cfd8df', 0, { tron: true, mauNap: '#9fb0ba' });
    K.noi([[y + .02, elip(-1.85, .15, 1.15, 1.15, 24)], [y + .09, elip(-1.85, .15, 1.15, 1.15, 24)]], '#ff6a3c', 5, { nap: false });
    for (const g of [1.05, 2.1]) { const q = R.map(([t, r]) => { const cx = muot(.45, 1, t) * .95, x = cx + Math.cos(g) * 1.97 * r, z = Math.sin(g) * 1.47 * r; return [t * H, [[x - .05, z - .02], [x + .05, z - .02], [x + .05, z + .05], [x - .05, z + .05]]]; }); K.noi(q, '#e8f6ff', 5, { nap: false }); }
    K.hop(0, .2, 5, 3.6, 0, .9, '#d9dfe2', 3);
  },
  hilton(K) { /* đế rộng năm tầng, thân kính xanh xếp lớp lệch nhau, vân trắng ngang, mái vát sáng xanh */
    const v = (x, z, w, d) => vat(x, z, w, d, .22);
    K.noi([[0, v(0, 0, 3.7, 3)], [.95, v(.06, 0, 3.9, 3.15)], [2.1, v(-.04, 0, 3.6, 2.95)]], '#2a7fcf', 2);
    let y = 2.1; for (const [h, x, z, w] of [[2.7, .05, 0, 2.6], [2.6, -.10, .08, 2.55], [2.6, .10, -.02, 2.62]]) { K.noi([[y, v(x, z, w - .10, 2.15)], [y + h, v(x + .05, z + .04, w + .08, 2.28)]], '#1f86e6', 2); y += h; }
    const a = [[-1.2, -1.05], [1.38, -1.05], [1.38, 1.13], [-1.2, 1.13]]; K.noi([[y, a], [y + .55, a]], '#36a0ff', 2, { nap: false });
    { const lo = y + .55, m = '#59b4f2'; const g = a.map(([x, z]) => new THREE.Vector3(x, lo + (1.38 - x) / 2.58 * .15 + (x > 0 ? .15 : 1.25), z)); const mat = (p, q, r, s) => { const n = q.clone().sub(p).cross(r.clone().sub(p)).normalize(); for (const w of [p, q, r, p, r, s]) K._d(w, n, [w.x + w.z, w.y], C(m), 2); }; const b = a.map(([x, z]) => new THREE.Vector3(x, lo, z)); mat(b[3], b[2], g[2], g[3]); mat(b[1], b[0], g[0], g[1]); mat(b[0], b[3], g[3], g[0]); mat(b[2], b[1], g[1], g[2]); mat(g[3], g[2], g[1], g[0]);
      for (let i = 0; i < 4; i++) { const p = g[i], q = g[(i + 1) % 4], n = new THREE.Vector3(q.z - p.z, 0, p.x - q.x).normalize().negate(), o = n.clone().multiplyScalar(.03), h = new THREE.Vector3(0, -.13, 0), P = p.clone().add(o), Q2 = q.clone().add(o); const T = [P.clone().add(h), Q2.clone().add(h), Q2, P.clone().add(h), Q2, P]; for (const w of T) K._d(w, n, [0, 0], C('#3fc0ff'), 5); for (const w of [T[0], T[2], T[1], T[3], T[5], T[4]]) K._d(w, n, [0, 0], C('#3fc0ff'), 5); } }
  },
  vietcombank(K) { /* thân trắng nẹp đứng, đỉnh giật cấp, chóp nhọn lệch trái */
    const v = (x, w, d, k = .3) => vat(x, 0, w, d, k), m = '#dfe7ec';
    K.hop(0, .2, 4.6, 3.4, 0, .9, '#e8e4db', 3); K.noi([[.9, v(0, 3.3, 2.7)], [9.4, v(0, 3.2, 2.6)]], m, 1); K.noi([[9.4, v(-.12, 2.8, 2.35)], [10.7, v(-.12, 2.75, 2.3)]], m, 1); K.noi([[10.7, v(-.3, 2.2, 2)], [11.8, v(-.3, 2.1, 1.9)]], m, 1); K.noi([[11.8, v(-.55, 1.5, 1.6, .2)], [12.8, v(-.55, 1.4, 1.5, .2)]], m, 1);
    K.noi([[12.8, v(-.8, .7, .8, .1)], [14, v(-.85, .45, .5, .1)]], '#f4f8fa', 0); K.tru(-.9, 0, .09, 14, 15.6, '#ffffff', 5, 8, .02); for (const [y, w, x, d] of [[9.4, 3.24, 0, 2.64], [10.7, 2.8, -.12, 2.35], [11.8, 2.14, -.3, 1.94], [12.8, 1.44, -.55, 1.54]]) K.noi([[y - .07, vat(x, 0, w, d, .28)], [y + .02, vat(x, 0, w, d, .28)]], '#fff2d6', 5, { nap: false });
  },
  ifc(K) { /* khối cong, lưới chéo ánh đồng */
    const H = 13.4, q = (r, l) => elip(0, 0, 1.9 * r + l, 1.55 * r + l, 40); K.noi([[0, q(1.12, 0)], [1.1, q(1.12, 0)]], '#d7c3a6', 3); K.noi([[1.1, q(.98, 0)], [5, q(1, 0)], [10, q(1, 0)], [H, q(.97, 0)]], '#8d97a4', 4, { tron: true });
    K.noi([[H - .9, q(.99, .03)], [H - .8, q(.99, .03)]], '#ff7a54', 5, { nap: false }); K.noi([[H, q(.97, 0)], [H + .08, q(.97, 0)]], '#ffb27a', 5, { nap: false }); K.hop(0, 0, 1.6, 1.3, H, H + .7, '#c9bfb2', 0);
  },
  timessq(K) { K.hop(-.75, 0, 1.7, 2, 0, 11.2, '#1f7f78', 6); K.hop(.95, -.3, 1.6, 1.9, 0, 10.7, '#248b84', 6); K.hop(0, .4, 4.2, 2.6, 0, 1.3, '#cfe0dc', 3); },
  renaissance(K) { K.hop(0, 0, 4.6, 1.9, 0, 6.4, '#f3e7d3', 3); K.hop(0, .1, 2.2, 2.1, 0, 7, '#f7eee0', 3); K.hop(0, 0, 1.2, 1.2, 7, 7.5, '#e7d6bc', 0); },
  melinh(K) { K.hop(0, 0, 3, 2.3, 0, 6.2, '#c4553c', 3); K.noi([[0, elip(0, 1.05, 1, .55, 20)], [6.9, elip(0, 1.05, 1, .55, 20)]], '#3e8fa8', 2, { tron: true }); K.hop(0, 0, 1.7, 1.5, 6.2, 7, '#d56a4c', 3); },
  landmark(K) { /* bó ống vuông cao thấp khác nhau */ const m = '#b9d2e2'; for (const [x, z, h] of [[0, 0, 34], [-1.7, 0, 29], [1.7, 0, 27], [0, 1.7, 31], [0, -1.7, 24], [-1.7, 1.7, 21], [1.7, 1.7, 23], [3.3, 0, 17], [-3.3, 0, 15]]) K.hop(x, z, 1.66, 1.66, 0, h, m, 1); K.tru(0, 0, .16, 34, 38, '#ffffff', 5, 8, .03); },
};

function vatLieuNha(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, envMapIntensity: 1.25 }); m.customProgramCacheKey = () => 'mattica-saigon';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uPho: U.uPho, uT: U.uT });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv;attribute float aLoai;varying vec2 vU;varying float vL;varying float vCao;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=aUv;vL=aLoai;vCao=position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vU;varying float vL;varying float vCao;uniform float uPho,uT;vec3 sSang;float sKinh;${GLSL_NHIEU}
float net(float x,float w){float f=fwidth(x),d=abs(fract(x)-.5);return mix(smoothstep(.5-w-f,.5-w+f,d),w*2.,smoothstep(.35,.9,f));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{float L=floor(vL+.5);sSang=vec3(0.);sKinh=0.;vec3 b=diffuseColor.rgb;vec2 id=vec2(0.);float cua=0.;
 if(L==1.){float a=net(vU.x*2.6,.10),t=net(vU.y*3.,.07);sKinh=(1.-a)*(1.-t*.6);diffuseColor.rgb=mix(b*.62,mix(b,vec3(1.),.72),max(a,t*.45));id=floor(vec2(vU.x*2.6+.5,vU.y*3.+.5));cua=sKinh;}
 else if(L==2.){float t=net(vU.y*2.3,.10),a=net(vU.x*2.2,.03);sKinh=1.-t;sSang+=b*(.18*(1.-uPho)+uPho*t*vec3(.5,1.1,1.7));diffuseColor.rgb=mix(b*.55,vec3(.96,.98,1.),max(t,a*.35));id=floor(vec2(vU.x*2.2+.5,vU.y*2.3+.5));cua=sKinh;}
 else if(L==3.){float a=net(vU.x*2.2,.20),t=net(vU.y*2.6,.20);cua=(1.-a)*(1.-t);sKinh=cua*.7;diffuseColor.rgb=mix(b,vec3(.16,.32,.40),cua*.85);id=floor(vec2(vU.x*2.2+.5,vU.y*2.6+.5));}
 else if(L==4.){float a=net(vU.x*1.7+vU.y*.9,.10),c=net(vU.x*1.7-vU.y*.9,.10),l=max(a,c);sKinh=1.-l;diffuseColor.rgb=mix(b*.6,vec3(1.,.80,.58),l*.9);id=floor(vec2(vU.x*2.2,vU.y*2.6));cua=1.-l;}
 else if(L==6.){float a=net(vU.x*2.2,.07),t=net(vU.y*2.8,.05);sKinh=1.-max(a,t);diffuseColor.rgb=mix(b*.8,b*1.6+.12,max(a,t*.5));id=floor(vec2(vU.x*2.2+.5,vU.y*2.8+.5));cua=sKinh;
  vec3 cv=.5+.5*cos(6.283*(floor(vU.x*2.2+.5)*.13+uT*.04+vec3(0.,.33,.67)));sSang+=cv*a*uPho*2.4;}
 else if(L==5.){sSang+=b*(.12+uPho*2.6);}
 float h=bam(id+floor(vL)*7.+vec2(3.,11.)),tg=bam(vec2(id.y,L*3.)),bat=step(L==3.?.52:.62-.30*step(.82,tg),h)*smoothstep(h*.5,h*.5+.35,uPho);sSang+=mix(vec3(1.,.66,.30),vec3(.70,.88,1.),step(.86,h))*cua*bat*(.22+.75*fract(h*17.))*1.05;
 diffuseColor.rgb*=.90+.10*smoothstep(0.,2.5,vCao);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.72,.10,sKinh);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=.55*sKinh;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sSang;');
  };
  return m;
}

/* ---------- XẾP THÀNH PHỐ ---------- */
export function saigon(U, nhe, hep) {
  const G = new THREE.Group(), K = new Khoi(), r = gieo(44), kx = hep ? .58 : 1, Y = .35;
  for (const [t, x, z, g, k] of [['ifc', -29, -41, .1, .72], ['bitexco', -17, -44, -.05, .74], ['renaissance', -12, -36, .05, .85], ['melinh', -5.5, -37, 0, .8], ['timessq', 4.5, -45, .08, .82], ['hilton', 18.6, -37, -.2, .98], ['vietcombank', 27, -42, -.12, .80], ['landmark', 84, -112, .3, .95]]) { K.dat(x * kx, z, g, k); TOA[t](K); }
  /* các cao ốc phía sau, nhạt và thấp hơn */
  const mau = ['#f7d9c8', '#d5e6ee', '#f2ead8', '#c9dfe0', '#f6c9c4', '#e3dcf0', '#cfe6da']; for (let i = 0; i < (nhe ? 26 : 52); i++) { const x = (r() - .5) * 124, z = -48 - r() * 26, h = 3.2 + r() * r() * 9, w = 1.6 + r() * 1.7, l = [3, 3, 1, 2, 3][r() * 5 | 0]; K.dat(x * (hep ? .75 : 1), z, (r() - .5) * .5); K.hop(0, 0, w, w * (.7 + r() * .5), 0, h, l === 3 ? mau[r() * mau.length | 0] : ['#7fb2cf', '#8cc4c4', '#a3b8d8'][r() * 3 | 0], l); if (r() > .5) K.hop(0, 0, w * .5, w * .4, h, h + .4 + r() * .5, '#dcd6cc', 0); }
  for (let i = 0; i < 26; i++) { const x = (i / 25 - .5) * 120 + (r() - .5) * 3, w = 2 + r() * 2.4; K.dat(x, 62 + r() * 14, r() * .4); K.hop(0, 0, w, 2, 0, 1.6 + r() * r() * 6, mau[r() * mau.length | 0], 3); }
  nhaRong(K.dat(hep ? -7 : -13, 45, Math.PI + .12, 1.12));
  const x = new THREE.Mesh(K.xong(), vatLieuNha(U)); x.position.y = Y; x.frustumCulled = false; G.add(x);
  G.add(cay(U, nhe, r), thuyen(U)); G.thuyen = G.children[2]; return G;
}

/* Bến Nhà Rồng: hai tầng hành lang vòm vàng, mái ngói đỏ hai lớp, đôi rồng trên nóc */
function nhaRong(K) {
  const V = '#ffb938', N = '#d8401f', T = '#fff4dc', mai = (w, d, y, h, lui) => { const q = (a, b) => [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]; K.noi([[y, q(w, d)], [y + .1, q(w, d)], [y + h, q(w - lui, Math.max(.14, d - lui))]], N, 0, { mauNap: N }); };
  K.hop(0, 0, 13.6, 5.4, 0, .25, T, 0); K.hop(0, 0, 12.2, 4, .25, 2.5, V, 3); K.hop(0, 0, 12.2, 4, 2.6, 4.2, V, 3); K.hop(0, 0, 13, 4.9, 2.45, 2.62, T, 0);
  for (let i = 0; i <= 13; i++) for (const s of [-1, 1]) { K.tru(-6.3 + i * .97, s * 2.35, .11, .25, 2.45, T, 0, 8); K.tru(-6.3 + i * .97, s * 2.3, .09, 2.62, 4.2, T, 0, 8); }
  mai(13.8, 5.7, 4.2, 1.15, 3.6); K.hop(0, 0, 6.6, 1.7, 5.3, 6, V, 3); mai(7.8, 2.9, 6, 1.0, 2.6); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8; K.tru(s * (.55 + t * 1.9), 0, .16 - .08 * t, 7 + Math.abs(Math.sin(t * 7)) * .30, 7.28 + Math.abs(Math.sin(t * 7)) * .30, '#3fae8c', 0, 7); } K.tru(0, 0, .22, 7, 7.5, '#ffd23f', 5, 10, .12);
  K.tru(0, 3.2, .06, 0, 8.4, T, 0, 6);
}

/* hàng cây bến Bạch Đằng: xanh, xen phượng đỏ, bằng lăng tím, giấy hồng */
function cay(U, nhe, r) {
  const g = new THREE.SphereGeometry(1, nhe ? 9 : 14, nhe ? 7 : 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .13 * Math.sin(x * 6 + y * 4) * Math.sin(z * 6 - y * 5); p.setXYZ(i, x * k, y * k * .82, z * k); } g.computeVertexNormals();
  const n = nhe ? 170 : 380, m = new THREE.MeshStandardMaterial({ roughness: .9 }), x = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color();
  m.customProgramCacheKey = () => 'mattica-cay'; m.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying float vH;varying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;vQ=position*instanceMatrix[1].y*3.+instanceMatrix[3].xyz;transformed.x+=sin(uT*.8+instanceMatrix[3].x)*.05*(position.y+1.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;varying vec3 vQ;'+GLSL_NHIEU).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=(.58+.50*smoothstep(-.8,.8,vH))*(.62+.85*smoothstep(.25,.75,nh3(vQ*2.4)));'); };
  const S = ['#1f8f4a', '#2fa552', '#187a43', '#46b34c', '#249650', '#36a84a', '#1c8450', '#58ba4e', '#2a9d4d', '#3aac56', '#ff5a3a', '#ff6fae'];
  for (let i = 0; i < n; i++) { const a = Math.PI + r() * Math.PI, ra = 1.13 + r() * r() * .30, sau = i % 6 === 5, g2 = sau ? r() * Math.PI : a, X = Math.cos(g2) * 25 * ra * (1 + r() * .5), Z = 5 + Math.sin(g2) * 21 * (sau ? ra + .12 : ra), s = .32 + r() * .42; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6); x.setMatrixAt(i, M.compose(new THREE.Vector3(X, .45 + s * .95, Z), Q, new THREE.Vector3(s, s * (1 + r() * .3), s))); x.setColorAt(i, c.set(S[r() * S.length | 0])); }
  return x;
}

/* buýt sông màu vàng trắng */
function thuyen(U) {
  const G = new THREE.Group(), m = vatLieuNha(U); for (const [x, z, h, mau] of [[-15.5, -8.5, .25, '#ffc21f'], [15.8, -10.5, -.3, '#ff5a3c']]) {
    const K = new Khoi(), t = (w, d, l) => [[-w / 2, -d / 2], [w / 2 - .5, -d / 2], [w / 2 + l, 0], [w / 2 - .5, d / 2], [-w / 2, d / 2]]; K.noi([[-.1, t(3.1, .8, .1)], [.38, t(3.3, 1.05, .35)]], mau, 0, { mauNap: '#fff6e6' }); K.hop(-.25, 0, 2.2, .82, .38, .85, '#ffffff', 3); K.hop(-.25, 0, 2.4, .95, .85, .93, mau, 0); K.hop(.45, 0, .5, .6, .93, 1.15, '#ffffff', 3);
    const o = new THREE.Mesh(K.xong(), m); o.position.set(x, 0, z); o.rotation.y = h; o.userData = { x, h }; G.add(o); }
  return G;
}
export function troiThuyen(G, t) { G.children.forEach((o, i) => { o.position.x = o.userData.x + Math.sin(t * .05 + i * 2) * 2.4; o.position.y = Math.sin(t * .9 + i) * .03; o.rotation.z = Math.sin(t * .7 + i * 2) * .015; }); }
