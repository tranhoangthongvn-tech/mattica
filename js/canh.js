/* Trời, cát, hồ, bệ đá, dãy phố, hàng cọ và màu theo giờ */
import * as THREE from 'three';
import { GLSL_NHIEU, gieo, nhieu, kep, tron, muot } from './nen.js';

/* ---------- MÀU THEO GIỜ ---------- */
const GIO = [0, .13, .25, .5, .64, .765, .88, 1];
const BANG = {
  dinh: ['#2f86ea', '#2a93ea', '#1583e6', '#0868dc', '#1f78dc', '#5a3cc0', '#0b1a5e', '#0b1a5e'],
  giua: ['#ffafc0', '#a6e4f2', '#6fcbf6', '#3fb0f8', '#a4dcee', '#ff6f86', '#2b41b4', '#2b41b4'],
  chan: ['#ffdfae', '#ffeec8', '#eafaf0', '#cdf4f6', '#ffdc8a', '#ffb45e', '#d2589c', '#d2589c'],
  nang: ['#ffcf9f', '#ffdcb4', '#ffe8c8', '#fff4e2', '#ffd29a', '#ffa274', '#a9bdf6', '#a9bdf6'],
};
const SO = {
  manh: [3.2, 3.6, 4.0, 4.4, 4.2, 2.7, .95, .95], // độ mạnh nắng
  nen: [.8, .85, .9, .95, .85, .7, .5, .5],       // ánh sáng nền
  cao: [.13, .3, .62, .98, .42, .1, .55, .6],     // độ cao mặt trời
  huong: [-.62, -.75, -.9, -.55, .75, .5, -.5, -.5], // hướng mặt trời
  sao: [0, 0, 0, 0, 0, .1, 1, 1],
};
const RGB = Object.fromEntries(Object.entries(BANG).map(([k, v]) => [k, v.map(h => new THREE.Color(h))]));
export function theoGio(p, ra) {
  let i = 0; while (i < 6 && p > GIO[i + 1]) i++; const t = muot(GIO[i], GIO[i + 1], p);
  for (const k in RGB) (ra[k] ||= new THREE.Color()).lerpColors(RGB[k][i], RGB[k][i + 1], t);
  for (const k in SO) ra[k] = tron(SO[k][i], SO[k][i + 1], t);
  const a = ra.huong, e = ra.cao; (ra.dir ||= new THREE.Vector3()).set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e) * (e > .5 ? .55 : 1)).normalize();
  return ra;
}

/* ---------- TRỜI ---------- */
export function troi(U) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;}',
    fragmentShader: `varying vec3 vD;uniform vec3 uDinh,uGiua,uChan,uNang,uDir;uniform float uT,uSao,uManh;${GLSL_NHIEU}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uChan,uGiua,smoothstep(0.,.20,y));c=mix(c,uDinh,smoothstep(.10,.62,y));
 float s=max(dot(d,uDir),0.);float tk=smoothstep(.55,1.,uManh/3.);
 c+=uNang*(pow(s,7.)*.20+pow(s,60.)*.42)*tk;c+=uNang*smoothstep(.99925,.99955,s)*mix(1.6,9.,tk);c+=uNang*pow(s,900.)*mix(.3,1.6,tk);
 if(y>.015){vec2 q=d.xz/(d.y+.13);float n=fbm(q*1.25+vec2(uT*.012,0.)),n2=fbm(q*3.1+7.+vec2(uT*.02,0.));float m=smoothstep(.50,.78,n+.20*(n2-.5))*smoothstep(.015,.16,y);
  vec3 may=mix(uGiua*.55+uNang*.52,vec3(1.)*.98,.35*tk);may=mix(may*.35+uGiua*.35,may,tk);may+=uNang*pow(s,5.)*.5*tk;c=mix(c,may,m*.82);}
 if(uSao>.01&&y>.05){vec2 g=vec2(atan(d.x,d.z)*46.,asin(d.y)*46.);vec2 id=floor(g);float h=bam(id);vec2 o=fract(g)-.5-(vec2(bam(id+3.),bam(id+8.))-.5)*.7;c+=vec3(1.,.95,.85)*step(.90,h)*smoothstep(.09,.0,length(o))*(.6+.5*sin(uT*2.+h*90.))*uSao*smoothstep(.05,.3,y)*1.6;}
 gl_FragColor=vec4(c,1.);}`,
  });
  const x = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), m); x.frustumCulled = false; x.renderOrder = -10; return x;
}

/* ---------- ĐỊA HÌNH ---------- */
const HO = { x: 0, z: 5, rx: 25, rz: 21 };
export function cao(x, z) {
  const u = (x - HO.x) / HO.rx, v = (z - HO.z) / HO.rz, r = Math.hypot(u, v), g = Math.atan2(v, u);
  const bo = 1 + .07 * Math.sin(g * 3 + 1) + .05 * Math.sin(g * 5 + 2.2) + .03 * Math.sin(g * 9), t = (r - bo) * 21;
  if (t < 0) return -1.5 * (1 - Math.exp(t * .22));
  return .42 * (1 - Math.exp(-t * 1.6)) + .10 * nhieu(x * .2 + 9, z * .2) * muot(2, 6, t); /* bờ kè rồi công viên bằng phẳng */
}
export function cat(U, nhe) {
  const n = nhe ? 130 : 210, g = new THREE.PlaneGeometry(230, 190, n, n); g.rotateX(-Math.PI / 2); g.translate(0, 0, -18);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, cao(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: '#ffd0a4', roughness: .95 }); m.customProgramCacheKey = () => 'mattica-cat';
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;${GLSL_NHIEU}
float gon(vec2 p){float w=nh(p*.35)*5.+nh(p*.9)*1.4;return sin((p.x*.55+p.y*1.6)*2.6+w*2.2);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{float n=fbm(vW.xz*.5),t=(length(vec2(vW.x/25.,(vW.z-5.)/21.))-1.)*21.;vec2 o=abs(fract(vW.xz*vec2(.7,.7))-.5);float ke=smoothstep(.46,.5,max(o.x,o.y))*exp(-length(cameraPosition-vW)*.03);
vec3 da=vec3(1.,.80,.68)*(.92+.14*n)*(1.-.18*ke),co=mix(vec3(.13,.50,.20),vec3(.34,.70,.22),n),duong=vec3(.80,.72,.72)*(.92+.12*n);
vec3 c=mix(da,co,smoothstep(3.2,3.6,t+n*.5));c=mix(c,duong,smoothstep(9.5,10.2,t));diffuseColor.rgb=c;float uot=1.-smoothstep(.03,.30,vW.y);diffuseColor.rgb*=1.-.34*uot;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float e=.06,xa=exp(-length(vViewPosition)*.018);float a=gon(vW.xz),b=gon(vW.xz+vec2(e,0.)),c=gon(vW.xz+vec2(0.,e));vec3 q=normalize(vec3((a-b),e*9.,(a-c)));normal=normalize(normal+(viewMatrix*vec4(q-vec3(0.,1.,0.),0.)).xyz*.10*xa);}`);
  };
  const x = new THREE.Mesh(g, m); x.receiveShadow = true; return x;
}

/* ---------- BỆ ĐÁ HAI TẦNG ---------- */
export function be() {
  const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#fbe6d2', roughness: .72 }); m.customProgramCacheKey = () => 'mattica-be';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;${GLSL_NHIEU}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{float a=fbm(vec2(vW.x*.5+vW.y*2.,vW.z*1.3+vW.y*5.)),b=fbm(vec2(vW.x*3.,vW.z*9.+vW.y*14.));diffuseColor.rgb*=.86+.22*a+.10*b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.66,.52),smoothstep(.58,.70,a)*.4);diffuseColor.rgb*=.55+.45*smoothstep(-.02,.16,vW.y);}');
  };
  const tam = (w, d, r, h, y) => { const s = new THREE.Shape(), x = w / 2, z = d / 2; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 14 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; G.add(q); };
  tam(15.6, 5.4, 1.5, .5, -.42); tam(14, 3.5, .9, .1, .125); G.dia = () => { G.clear(); for (const [r, h, y] of [[4.7, .55, -.2], [4.05, .3, .11]]) { const q = new THREE.Mesh(new THREE.LatheGeometry([[r, -h / 2], [r, h / 2 - .05], [r - .015, h / 2 - .015], [r - .05, h / 2], [0, h / 2]].map(v => new THREE.Vector2(...v)), 96), m); q.position.y = y; q.receiveShadow = q.castShadow = true; G.add(q); } }; return G;
}

/* ---------- DÃY PHỐ BÊN KIA HỒ ---------- */
function nha() { const p = [], n = [], M = .07, t = (a, b, c, k) => { p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) n.push(...k); }, v = (a, b, c, d, k) => { t(a, b, c, k); t(a, c, d, k); }, q = Math.hypot(.5, M), a = .5, m = 1 - M;
  v([-a, 0, a], [a, 0, a], [a, m, a], [-a, m, a], [0, 0, 1]); v([a, 0, -a], [-a, 0, -a], [-a, m, -a], [a, m, -a], [0, 0, -1]); v([a, 0, a], [a, 0, -a], [a, m, -a], [a, m, a], [1, 0, 0]); v([-a, 0, -a], [-a, 0, a], [-a, m, a], [-a, m, -a], [-1, 0, 0]);
  t([-a, m, a], [a, m, a], [0, 1, a], [0, 0, 1]); t([a, m, -a], [-a, m, -a], [0, 1, -a], [0, 0, -1]); v([a, m, a], [a, m, -a], [0, 1, -a], [0, 1, a], [M / q, a / q, 0]); v([-a, m, -a], [-a, m, a], [0, 1, a], [0, 1, -a], [-M / q, a / q, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; }
export function pho(U, nhe) {
  const r = gieo(21), n = nhe ? 70 : 140, g = nha();
  const m = new THREE.MeshStandardMaterial({ roughness: .85 }); m.customProgramCacheKey = () => 'mattica-pho';
  m.onBeforeCompile = s => {
    s.uniforms.uPho = U.uPho;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;varying vec3 vNo;flat varying float vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 ti=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vK=position*ti;vNo=normal;vI=float(gl_InstanceID);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vK;varying vec3 vNo;flat varying float vI;uniform float uPho;vec3 pSang;${GLSL_NHIEU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
pSang=vec3(0.);{vec2 q=(abs(vNo.z)>.5?vK.xy:vK.zy)*vec2(1.12,.92)+vec2(.5,.05),id=floor(q),f=fract(q)-.5;if(abs(vNo.y)<.3){float v=smoothstep(.17,.15,abs(f.x))*smoothstep(.27,.25,abs(f.y)),kh=smoothstep(.225,.205,abs(f.x))*smoothstep(.325,.305,abs(f.y));float h=bam(id+vI*1.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.86),kh*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.34,.36),v);pSang=mix(vec3(1.,.66,.28),vec3(1.,.45,.38),step(.75,h))*v*step(.36,h)*uPho*2.4;}else diffuseColor.rgb=vec3(.72,.25,.15)*(.85+.3*bam(vec2(vI,3.)));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=pSang;');
  };
  const x = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), mau = ['#ff9d5c', '#ffcf7a', '#ff8580', '#ffe8bd', '#5fd6bd', '#ff8fae', '#fff0cf', '#ffa53d'], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = (r() - .5) * 100, ben = Math.sign(a), z = -26.5 - r() * 6, w = 1 + r() * .9, h = 1.2 + r() * r() * 3.2, y = cao(a, z);
    Q.setFromEuler(E.set(0, -ben * .22 + (r() - .5) * .14, 0)); x.setMatrixAt(i, M.compose(new THREE.Vector3(a, Math.max(y, .1) - .3, z), Q, new THREE.Vector3(w, h + .3, w * (.8 + r() * .5)))); x.setColorAt(i, c.set(mau[r() * mau.length | 0]));
  }
  return x;
}

/* ---------- HÀNG CỌ ---------- */
export function coDua(U, nhe) {
  const r = gieo(5), pos = [], nor = [], col = [], lay = [], day = (a, b, c, n, k, m) => { for (const [p, l] of [a, b, c]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(...k); lay.push(l); } }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const cay = (x, z, H, ng) => {
    const goc = V(x, cao(x, z) - .1, z), diem = t => V(goc.x + ng * t * t * H * .3, goc.y + H * t, goc.z), S = 9, R = 7;
    for (let i = 0; i < S; i++) for (let j = 0; j < R; j++) { const f = (a, b) => { const q = diem(a / S), k = (.2 - .09 * a / S) * (1 + .12 * (a % 2)), g = b / R * 6.283; return [V(q.x + Math.cos(g) * k, q.y, q.z + Math.sin(g) * k), a / S * .3]; }, A = f(i, j), B = f(i, j + 1), C = f(i + 1, j), D = f(i + 1, j + 1), n = V(Math.cos((j + .5) / R * 6.283), 0, Math.sin((j + .5) / R * 6.283)), k = i % 2 ? [.50, .33, .22] : [.60, .42, .29]; day(A, C, B, n, k); day(B, C, D, n, k); }
    const ngon = diem(1), L = nhe ? 11 : 15;
    for (let l = 0; l < L; l++) {
      const g = l / L * 6.283 + r() * .5, dai = 2.5 + r() * 1, len = .35 + r() * .7, h = V(Math.cos(g), 0, Math.sin(g)), ng2 = V(-h.z, 0, h.x), song = t => V(ngon.x + h.x * dai * t, ngon.y + len * Math.sin(t * 2.1) * 1.1 - 1.9 * t * t * (1.2 - len * .5), ngon.z + h.z * dai * t), K = 9, xanh = .8 + r() * .35;
      for (let i = 0; i < K; i++) { const t = i / K, u = (i + 1) / K, a = song(t), b = song(u), w = .62 * Math.sin(Math.PI * Math.min(1, t * .82 + .16)), k = [.13 * xanh, .42 * xanh, .20 * xanh], k2 = [.24 * xanh, .52 * xanh, .20 * xanh];
        for (const s of [1, -1]) { const m = a.clone().addScaledVector(ng2, s * w).addScaledVector(h, .34); m.y -= .34 * w; const n = V(ng2.x * s * .45, .85, ng2.z * s * .45).normalize(); day([a, .3 + t * .7], s > 0 ? [b, .3 + u * .7] : [m, .4 + t], s > 0 ? [m, .4 + t] : [b, .3 + u * .7], n, s > 0 ? k : k2); } }
    }
  };
  for (const [x, z, h, n] of [[-24, -9, 8.2, .5], [-27.500, -5.500, 6.4, -.3], [-20.500, -14.500, 7, .3], [25, -10, 8.8, -.5], [28.500, -4, 6.8, .2], [21, -15.500, 6.2, -.3], [-33, -13, 9, .4], [34, -14, 8.4, -.4]]) cay(x, z, h, n);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aLay', new THREE.Float32BufferAttribute(lay, 1));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'mattica-co';
  m.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLay;uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x+=sin(uT*.9+position.x*.4)*.16*aLay;transformed.y+=sin(uT*1.3+position.x*2.+position.z)*.07*aLay;'); };
  return new THREE.Mesh(g, m);
}

/* ---------- HỒ NƯỚC PHẢN CHIẾU ---------- */
export class Ho {
  constructor(U, ti) {
    this.ti = ti; this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); this.cam = new THREE.PerspectiveCamera(); this.M = new THREE.Matrix4(); this.gon = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)); this.k = 0;
    const g = new THREE.PlaneGeometry(66, 58, 110, 96); g.rotateX(-Math.PI / 2); g.translate(0, 0, 5); const p = g.attributes.position, s = new Float32Array(p.count); for (let i = 0; i < p.count; i++) s[i] = -cao(p.getX(i), p.getZ(i)); g.setAttribute('aSau', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, uniforms: { ...U, uPC: { value: this.rt.texture }, uMT: { value: this.M }, uGon: { value: this.gon } },
      vertexShader: 'attribute float aSau;uniform mat4 uMT;varying vec4 vR;varying vec3 vW;varying float vS;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vS=aSau;vR=uMT*w;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D uPC;uniform vec3 uNang,uDir,uChan,uGiua;uniform float uT,uManh,uSang;uniform vec4 uGon[6];varying vec4 vR;varying vec3 vW;varying float vS;${GLSL_NHIEU}
vec2 song(vec2 p){vec2 d=vec2(0.);p+=1.3*vec2(nh(p*.23+uT*.05),nh(p*.21-uT*.04+9.));
 d+=vec2(.86,.50)*cos(dot(p,vec2(.86,.50))*.95+uT*.9)*.030;d+=vec2(-.42,.91)*cos(dot(p,vec2(-.42,.91))*1.5+uT*1.1)*.030;d+=vec2(.97,-.22)*cos(dot(p,vec2(.97,-.22))*2.3-uT*1.35)*.022;
 d+=vec2(.26,.97)*cos(dot(p,vec2(.26,.97))*3.6+uT*1.7)*.020;d+=vec2(-.75,-.66)*cos(dot(p,vec2(-.75,-.66))*5.3+uT*2.1)*.012;d+=vec2(.60,-.80)*cos(dot(p,vec2(.60,-.80))*8.1+uT*2.7)*.008;return d;}
void main(){if(vS<-.03)discard;vec2 p=vW.xz;float kc=length(cameraPosition-vW),xa=exp(-kc*.020);vec2 d=song(p)*xa*1.25;
 for(int i=0;i<6;i++){float t=uT-uGon[i].z;if(t>0.&&t<5.){vec2 q=p-uGon[i].xy;float l=length(q),w=l-t*2.3;d+=q/max(l,.05)*cos(w*5.)*exp(-w*w*2.2)*exp(-t*.9)*uGon[i].w*.34;}}
 vec2 bd=abs(p)-vec2(7.8,2.7);float bl=length(max(bd,0.));d+=normalize(p+1e-4)*sin(bl*7.-uT*2.2)*exp(-bl*1.5)*.05;
 vec3 N=normalize(vec3(d.x,1.,d.y)),V=normalize(cameraPosition-vW);float fr=.04+.96*pow(1.-max(dot(N,V),0.),4.2);
 vec2 uv=vR.xy/vR.w;uv+=d*vec2(.42,.95);vec3 pc=texture2D(uPC,clamp(uv,.002,.998)).rgb;
 float nong=1.-smoothstep(0.,1.25,vS);vec3 xanh=mix(vec3(.0,.44,.56),vec3(.10,.90,.78),nong);
 float tia=pow(1.-abs(nh(p*1.7+uT*.25)-nh(p*1.9-uT*.22+5.))*1.9,6.);xanh+=vec3(.7,.9,.7)*max(tia,0.)*.20*(.35+nong)*uSang;
 vec3 day=xanh*uSang*(.42*uNang+.58*mix(vec3(1.),uGiua,.5));
 vec3 o=mix(day,pc,clamp(fr*1.12+.07,0.,1.));
 vec3 H=normalize(V+uDir);o+=uNang*pow(max(dot(N,H),0.),420.)*uManh*1.5;
 float mep=1.-smoothstep(.0,.13,vS+.05*nh(p*3.+uT*.4)-.02*sin(uT*.9));o=mix(o,vec3(1.,.97,.92)*uSang*(.5+.5*uNang),mep*.6);
 float s=1.-exp(-kc*kc*.00011);o=mix(o,uChan*.96,s*.8);
 gl_FragColor=vec4(o,smoothstep(-.03,.05,vS)*mix(.93,1.,smoothstep(.1,.6,vS)));}`,
    });
    this.luoi = new THREE.Mesh(g, m); this.luoi.renderOrder = 1;
  }
  cham(x, z, t, k = 1) { this.gon[this.k = (this.k + 1) % 6].set(x, z, t, k); }
  co(w, h) { this.rt.setSize(Math.max(8, w * this.ti | 0), Math.max(8, h * this.ti | 0)); }
  /* vẽ cảnh soi ngược qua mặt nước y = 0 */
  ve(R, canh, cam) {
    const c = this.cam, a = this._a ||= new THREE.Vector3(), b = this._b ||= new THREE.Vector3(), u = this._u ||= new THREE.Vector3();
    cam.updateMatrixWorld(); a.setFromMatrixPosition(cam.matrixWorld); b.set(0, 0, -1).transformDirection(cam.matrixWorld).add(a); u.set(0, 1, 0).transformDirection(cam.matrixWorld);
    c.position.set(a.x, -a.y, a.z); c.up.set(u.x, -u.y, u.z).multiplyScalar(-1); c.up.set(u.x, -u.y, u.z); b.y *= -1; c.lookAt(b); c.near = cam.near; c.far = cam.far; c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix);
    this.M.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const P = (this._p ||= new THREE.Plane()).set(b.set(0, 1, 0), .02).applyMatrix4(c.matrixWorldInverse), k = (this._k ||= new THREE.Vector4()).set(P.normal.x, P.normal.y, P.normal.z, P.constant), m = c.projectionMatrix.elements, q = this._q ||= new THREE.Vector4();
    q.set((Math.sign(k.x) + m[8]) / m[0], (Math.sign(k.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); k.multiplyScalar(2 / k.dot(q)); m[2] = k.x; m[6] = k.y; m[10] = k.z + 1; m[14] = k.w;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.layers.set(0); this.luoi.visible = false; const s = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(this.rt); R.clear(); R.render(canh, c); R.setRenderTarget(null); R.shadowMap.autoUpdate = s; this.luoi.visible = true;
  }
}
export { kep };
