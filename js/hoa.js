/* Cỏ, hoa giấy, bầy kính bay và bụi nắng */
import * as THREE from 'three';
import { gieo, kep } from './nen.js';
import { raiDiem, CHAN } from './logo.js';
import { canhKinh } from './kinh.js';
import { COLORS } from './dulieu.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), LEN = V(0, 1, 0);

function ran(m, khoa, U, dau, than) {
  m.customProgramCacheKey = () => khoa;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + dau).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + than); };
  return m;
}
/* từng cây mọc lệch nhịp theo aMoc, lay theo gió và theo chuột */
const DAU = 'attribute vec2 aMoc;uniform float uMoc,uRut,uT;uniform vec3 uChuot;';
const THAN = `float nhip=smoothstep(aMoc.x*.72,aMoc.x*.72+.28,uMoc)*(1.-smoothstep(aMoc.y*.7,aMoc.y*.7+.3,uRut));float nay=nhip*(1.+.25*sin(nhip*3.1416));transformed*=nay;
vec3 gocI=instanceMatrix[3].xyz;float g=uT*1.5+gocI.x*1.1+gocI.y*2.;vec3 gio=vec3(sin(g)+.5*sin(g*2.3),0.,cos(g*.8))*.05*position.y/max(.001,1.);
vec3 dc=gocI-uChuot;float k=exp(-dot(dc,dc)*.9);gio+=normalize(dc+vec3(.001))*k*.45*position.y;transformed+=gio*nay;`;

export function vuon(geoTho, U, nhe) {
  const G = new THREE.Group(), r = gieo(77), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Quaternion(), c = new THREE.Color();
  const loc = n => n.y > .5 ? 2.6 : n.z > .5 ? 1.15 : n.z < -.5 ? .12 : n.y < -.5 ? .05 : .34;
  /* thành chữ và lòng chữ chỉ có cỏ thấp, sẫm; hoa dồn ra mặt trước và nóc để đọc được chữ */
  const hong = n => n.y <= .5 && Math.abs(n.z) <= .5, locHoa = n => hong(n) ? .03 : loc(n), nho = d => hong(d.n) ? .5 : d.n.y > .5 ? .8 : .85;
  const rai = (x, ds, tl, mau, ngua) => { const moc = new Float32Array(ds.length * 2); ds.forEach((d, i) => {
    const h = d.n.clone().multiplyScalar(ngua).addScaledVector(LEN, .55).add(V((r() - .5) * .7, 0, (r() - .5) * .7)).normalize(); Q.setFromUnitVectors(LEN, h).multiply(Z.setFromAxisAngle(LEN, r() * 6.283)); const s = tl(r) * nho(d);
    x.setMatrixAt(i, M.compose(d.p.clone().setY(d.p.y + CHAN), Q, V(s, s * (.8 + r() * .5), s))); x.setColorAt(i, mau(r, c, d)); moc[i * 2] = kep((d.p.x / 13 + .5) * .6 + r() * .4); moc[i * 2 + 1] = kep((.5 - d.p.x / 13) * .5 + r() * .5); });
    x.geometry.setAttribute('aMoc', new THREE.InstancedBufferAttribute(moc, 2)); x.frustumCulled = false; G.add(x); return x; };
  /* cỏ: lá cong ba đốt */
  const la = new THREE.BufferGeometry(); la.setAttribute('position', new THREE.Float32BufferAttribute([-.09, 0, 0, .09, 0, 0, -.075, .45, .05, .075, .45, .05, -.045, .8, .16, .045, .8, .16, 0, 1, .3], 3)); la.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); la.computeVertexNormals();
  const mc = ran(new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide }), 'mattica-la', U, DAU, THAN), n1 = nhe ? 3000 : 8200;
  rai(new THREE.InstancedMesh(la, mc, n1), raiDiem(geoTho, n1, 3, loc), r => .17 + r() * .22, (r, c, d) => { const t = hong(d.n) ? .42 : 1; return c.setRGB((.10 + r() * .16) * t, (.34 + r() * .26) * t, (.07 + r() * .09) * t); }, .8);
  /* hoa giấy: ba cánh gấp có nhị, và cúc năm cánh */
  const hoa = (canh, rong, up, nhi) => { const p = [], k = [], ix = []; for (let i = 0; i < canh; i++) { const a = i / canh * 6.283, R = (x, y, z) => { p.push(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)); return p.length / 3 - 1; }, o = R(0, .02, 0), l = R(-rong, .34 * up, .55), q = R(rong, .34 * up, .55), t = R(0, .62 * up, 1), g = R(0, .2 * up, .58); k.push(.55, 1, 1, 1.12, .85); ix.push(o, g, l, o, q, g, l, g, t, g, q, t); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; p.push(0, .24, 0, Math.cos(a) * nhi, .12, Math.sin(a) * nhi, Math.cos(a + 1.05) * nhi, .12, Math.sin(a + 1.05) * nhi); const s = p.length / 3 - 3; ix.push(s, s + 2, s + 1); k.push(-1, -1, -1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSac', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const mh = () => { const m = ran(new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide }), 'mattica-hoa', U, DAU + 'attribute float aSac;varying float vSac;', THAN + 'vSac=aSac;'), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSac;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vSac<0.?vec3(1.,.78,.20):diffuseColor.rgb*vSac;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.10;'); }; return m; };
  const S1 = ['#ff5a4a', '#ff7a5c', '#ff4f7d', '#ff8f6b', '#ff3f68'], S2 = ['#ffffff', '#fff3df', '#ffd23f', '#ffb3c4', '#ffe27a'], n2 = nhe ? 620 : 1350, n3 = nhe ? 300 : 700;
  const ds = raiDiem(geoTho, n2, 11, locHoa); rai(new THREE.InstancedMesh(hoa(3, .42, 1.15, .1), mh(), n2), ds, r => .17 + r() * .17, (r, c) => c.set(S1[r() * 5 | 0]), 1.2);
  rai(new THREE.InstancedMesh(hoa(6, .24, .35, .2), mh(), n3), raiDiem(geoTho, n3, 29, locHoa), r => .15 + r() * .14, (r, c) => c.set(S2[r() * 5 | 0]), 1.3);
  return { G, diem: ds };
}

/* bầy kính: hoa rời khỏi chữ, xoè hai mắt kính làm cánh */
export function bayKinh(diem, U, nhe) {
  const n = nhe ? 34 : 62, G = new THREE.Group(), g0 = canhKinh(), r = gieo(9), c = new THREE.Color(), O = [], ks = Object.keys(COLORS).filter(k => !['den', 'sua', 'bac'].includes(k));
  const goc = new Float32Array(n * 3), so = new Float32Array(n * 4), sac = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const d = diem[(i * 7) % diem.length].p; goc.set([d.x, d.y + CHAN, d.z + .1], i * 3); so.set([r(), r(), r(), r()], i * 4); c.set(COLORS[ks[i % ks.length]][1]); sac.set([c.r, c.g, c.b], i * 3); }
  for (const ben of [1, -1]) {
    const g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k of ['position', 'normal', 'aGong']) g.setAttribute(k, g0.attributes[k]); g.instanceCount = n;
    g.setAttribute('aGoc', new THREE.InstancedBufferAttribute(goc, 3)); g.setAttribute('aSo', new THREE.InstancedBufferAttribute(so, 4)); g.setAttribute('aMau', new THREE.InstancedBufferAttribute(sac, 3));
    const m = new THREE.MeshStandardMaterial({ roughness: .25, side: THREE.DoubleSide, envMapIntensity: 1.3 }); m.customProgramCacheKey = () => 'mattica-bay';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uBen: { value: ben } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aGoc,aMau;attribute vec4 aSo;attribute float aGong;uniform float uBay,uDi,uT,uBen;varying float vG;varying vec3 vM;
mat3 quay(vec3 h){vec3 z=normalize(h),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);return mat3(x,y,z);}
vec3 duong(float t){float k=6.2832;vec3 o=vec3(sin(t*k+aSo.x*k)*(6.2+4.2*aSo.y),2.6+aSo.z*3.4+sin(t*k*2.+aSo.w*k)*.9,cos(t*k+aSo.x*k)*(3.6+3.*aSo.w)+.6);return o;}`)
        .replace('#include <beginnormal_vertex>', `float bd=aSo.x*.55,b=smoothstep(bd,bd+.45,uBay),di=smoothstep(aSo.y*.5,aSo.y*.5+.5,uDi);float t=uT*(.016+.012*aSo.w)+aSo.z;
vec3 q0=duong(t),q1=duong(t+.004);q0=mix(aGoc,q0,b)+vec3(0.,sin(b*3.1416)*1.2,0.);q0+=vec3(uBen*0.+14.*di*(aSo.z-.5),10.*di*di,-6.*di);vec3 hv=normalize(q1-duong(t));vec3 hg=normalize(vec3(hv.x*.9+(aSo.x-.5)*.6,hv.y*.7+.25+.25*sin(uT*.7+aSo.y*30.),1.));float lan=hv.x*-.5+.35*sin(uT*.9+aSo.w*30.);mat3 Rq=quay(hg)*mat3(cos(lan),sin(lan),0.,-sin(lan),cos(lan),0.,0.,0.,1.);
float dap=mix(.1,sin(uT*(7.+4.*aSo.w)+aSo.x*40.)*.55-.15,b)*uBen;mat3 Rd=mat3(cos(dap),0.,-sin(dap),0.,1.,0.,sin(dap),0.,cos(dap));
vec3 objectNormal=Rq*Rd*vec3(normal.x*uBen,normal.y,normal.z);vG=aGong;vM=aMau;`)
        .replace('#include <begin_vertex>', 'float cs=(.30+.20*aSo.y)*smoothstep(0.,.1,b)*(1.-di);vec3 transformed=q0+Rq*(Rd*vec3(position.x*uBen,position.y,position.z))*cs;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;varying vec3 vM;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat gg=step(.5,vG);diffuseColor.rgb=mix(vM*.30+.02,vM,gg);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.06,.32,gg);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vM*mix(.16,.06,gg);');
    };
    const x = new THREE.Mesh(g, m); x.frustumCulled = false; G.add(x);
  }
  return G;
}

/* bụi nắng ban ngày, đom đóm ban đêm */
export function buiNang(U, nhe) {
  const n = nhe ? 110 : 240, r = gieo(31), p = [], s = []; for (let i = 0; i < n; i++) { p.push((r() - .5) * 34, r() * 8 + .3, (r() - .5) * 22 + 4); s.push(r(), r()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSo', new THREE.Float32BufferAttribute(s, 2));
  const x = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute vec2 aSo;uniform float uT,uDem,uPx;varying float vA;void main(){vec3 q=position;q.x+=sin(uT*.2+aSo.x*40.)*1.2;q.y+=sin(uT*.35+aSo.y*50.)*.7;q.z+=cos(uT*.17+aSo.y*30.)*1.2;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=uPx*(.04+.05*aSo.x)*(1.+uDem*.6)/-v.z;vA=(.35+.65*pow(.5+.5*sin(uT*(1.+aSo.y*2.)+aSo.x*60.),3.))*smoothstep(1.,4.,-v.z);}', fragmentShader: 'uniform vec3 uNang;uniform float uDem;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(mix(uNang,vec3(1.,.82,.35),uDem)*a*a*vA*mix(.16,1.5,uDem),1.);}' })); x.frustumCulled = false; return x;
}
