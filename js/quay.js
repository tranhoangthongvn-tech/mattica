/* Cú máy mở đầu: cận cảnh một góc chữ M, lùi ra, bay một vòng quanh chữ, đáp về chính diện.
   Đường máy là đường cong bậc ba liền mạch, không dừng ở từng mốc. */
import * as THREE from 'three';
import { kep, tron, muot } from './nen.js';
import { CHAN } from './logo.js';

/* đường cong bậc ba qua mọi mốc, hai đầu vận tốc bằng 0 */
export function duongCong(moc) {
  const n = moc.length, T = moc.map(m => m[0]), D = moc[0].length - 1, out = [];
  for (let d = 0; d < D; d++) {
    const y = moc.map(m => m[d + 1]), a = [], b = [], c = [], r = []; for (let i = 0; i < n; i++) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i]; if (i === 0) { a.push(0); b.push(2 * h1); c.push(h1); r.push(6 * ((y[1] - y[0]) / h1)); } else if (i === n - 1) { a.push(h0); b.push(2 * h0); c.push(0); r.push(-6 * ((y[i] - y[i - 1]) / h0)); } else { a.push(h0); b.push(2 * (h0 + h1)); c.push(h1); r.push(6 * ((y[i + 1] - y[i]) / h1 - (y[i] - y[i - 1]) / h0)); } }
    for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]; } const M = Array(n); M[n - 1] = r[n - 1] / b[n - 1]; for (let i = n - 2; i >= 0; i--) M[i] = (r[i] - c[i] * M[i + 1]) / b[i]; out.push([y, M]);
  }
  return t => { t = kep(t, T[0], T[n - 1]); let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], A = (T[i + 1] - t) / h, B = 1 - A; return out.map(([y, M]) => A * y[i] + B * y[i + 1] + ((A ** 3 - A) * M[i] + (B ** 3 - B) * M[i + 1]) * h * h / 6); };
}

export const DAI = 12, DAU = new THREE.Vector3(-5.62, 1.93 + CHAN, .6), CUOI = new THREE.Vector3(5.12, 1.80 + CHAN, .22);
const tru = (g, r, y) => { g *= Math.PI / 180; return [Math.sin(g) * r, y, Math.cos(g) * r]; };

/* [giây, máy xyz, nhìn xyz, góc ống kính, nghiêng, dời x, dời y, nhoè nền] ; cuoi = khung chính diện của trang */
export function dungQuay(cuoi, k, them) {
  const B = DAU, C = cuoi;
  return duongCong([
    [0, B.x + 1.25, B.y - .60, B.z + 1.25, B.x + .10, B.y - .04, B.z, 32 + them * .5, .10, 0, 0, 1],
    [1.9, B.x + .62, B.y - .12, B.z + 1.85, B.x + .04, B.y + .02, B.z, 31 + them * .5, .03, 0, 0, 1],
    [3.1, -3.7, 2.05, 5.2 * k, -4.5, 1.75, .3, 36 + them, -.02, 0, 0, .55],
    [4.4, ...tru(20, 13 * k, 2.1), -.2, 1.9, 0, 40 + them, -.03, 0, 0, .12],
    [5.5, ...tru(70, 13 * k, 3.6), 1, 1.7, 0, 42 + them, -.05, 0, 0, .1],
    [6.6, ...tru(130, 12.8 * k, 4.2), .4, 1.5, 0, 42 + them, -.04, 0, 0, .1],
    [7.7, ...tru(188, 12.8 * k, 3.2), 0, 1.7, 0, 42 + them, -.02, 0, 0, .1],
    [8.8, ...tru(244, 12.8 * k, 3.5), -1, 1.7, 0, 42 + them, -.04, 0, 0, .1],
    [9.9, ...tru(302, 14.4 * k, 1.5), -.2, 2.1, 0, 39 + them * .7, -.02, C[7] * .5, C[8] * .5, .06],
    [DAI, C[0], C[1], C[2], C[3], C[4], C[5], C[6], 0, C[7], C[8], 0],
  ]);
}

/* đường bay của con bướm dẫn đường: luôn ở trước ống kính một quãng */
const BUOM = duongCong([
  [2.1, DAU.x, DAU.y, DAU.z + .02], [2.8, -4.7, 2.75, 1.9], [3.7, -2.6, 2.8, 4.4], [4.8, 2.6, 3.2, 6.6], [5.8, 7.6, 2.9, 3.2], [6.8, 6.6, 3.2, -4.4], [7.8, -.6, 3.7, -6.2], [8.8, -7.2, 3.3, -2.2], [9.8, -5.6, 3.6, 5.2], [10.8, 1.6, 4.1, 5.2], [DAI + .4, CUOI.x, CUOI.y + .03, CUOI.z]]);
const a = new THREE.Vector3(), c = new THREE.Vector3(), LEN = new THREE.Vector3(0, 1, 0);
export function buomChinh(t, V, mat, k) {
  const e = DAI + .4, b = muot(2.0, 2.35, t) * (1 - muot(e - .35, e, t)); V.uBayC.value = b;
  const q = BUOM(kep(t, 2.1, e)), q2 = BUOM(kep(t + .08, 2.1, e)); V.uViTri.value.set(q[0], q[1], q[2] * tron(1, k, b)); a.set(q2[0] - q[0], q2[1] - q[1], (q2[2] - q[2])); if (a.lengthSq() < 1e-7) a.set(-.5, 0, .3); a.normalize();
  const dau = t < 5; c.set(dau ? .28 : -.45, dau ? 1 : 0, dau ? 0 : .8).normalize(); V.uHuong.value.copy(c).lerp(a, b).normalize();
  c.copy(mat).sub(V.uViTri.value).normalize().multiplyScalar(.7).add(LEN).normalize(); a.set(0, dau ? 0 : 1, dau ? 1 : .55).normalize(); V.uLen.value.copy(a).lerp(c, b).normalize();
  V.uLon.value = .62 + .38 * muot(-.4, .3, Math.sin(t * 2.1)); V.uCoC.value = tron(.40, .72, muot(2.2, 5, t)) * tron(1, .92, muot(10, e, t));
}
