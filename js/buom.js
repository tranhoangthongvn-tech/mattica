/* Bướm thật: cánh lấy từ ảnh chụp, gập ở thân, uốn theo sải cánh, nắng xuyên qua cánh.
   Một bầy đậu sẵn trên chữ rồi bay lên, và một con dẫn đường cho máy quay. */
import * as THREE from 'three';
import { gieo } from './nen.js';
import { CHAN } from './logo.js';

/* ---------- KHỐI: hai cánh lưới + thân + râu ---------- */
function khoiBuom(nx, ny) {
  const p = [], n = [], k = [], ix = [], put = (x, y, z, a, b, c, l) => { p.push(x, y, z); n.push(a, b, c); k.push(l); return k.length - 1; };
  for (const s of [1, -1]) { const g = k.length; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) put(i / nx, 0, (j / ny - .5) * 1.5, 0, 1, 0, s); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = g + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; s > 0 ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); } }
  const trung = (rx, rz, z, y, m) => { const g = k.length, R = 8, S = 7; for (let j = 0; j <= S; j++) for (let i = 0; i <= R; i++) { const a = i / R * 6.283, b = j / S * Math.PI, q = Math.sin(b), X = Math.cos(a) * q, Y = Math.sin(a) * q, Z = -Math.cos(b); put(X * rx, Y * rx + y, Z * rz + z, X, Y, Z * .4, m); } for (let j = 0; j < S; j++) for (let i = 0; i < R; i++) { const a = g + j * (R + 1) + i, c = a + R + 1; ix.push(a, a + 1, c, a + 1, c + 1, c); } };
  trung(.062, .155, .06, .01, 0); trung(.046, .27, -.24, 0, 0); trung(.047, .05, .235, .012, 0);
  for (const s of [1, -1]) { let tr = null; for (let i = 0; i <= 7; i++) { const t = i / 7, x = s * (.02 + .17 * t), z = .26 + .30 * t, y = .03 + .10 * Math.sin(t * 2.2), w = i === 7 ? .014 : .006, a = put(x - w, y, z, 0, 1, 0, 0), b = put(x + w, y, z, 0, 1, 0, 0), c = put(x, y + w * 1.6, z, 0, 1, 0, 0); if (tr) for (const [u, v] of [[0, 1], [1, 2], [2, 0]]) ix.push(tr[u], tr[v], [a, b, c][u], tr[v], [a, b, c][v], [a, b, c][u]); tr = [a, b, c]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aBen', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(ix); return g;
}

/* ---------- SHADER CHUNG ---------- */
const DAU = `attribute float aBen;
uniform float uT;varying vec2 vC;varying float vThan;
float dapCanh(vec3 l,float bay,float pha,float mo,float lon){ /* góc nâng cánh tại một điểm: đầu cánh trễ hơn gốc, mép trước đi trước mép sau */
 float dau=.55+.55*mo;float tre=l.x*.95-l.z*.38;float f=sin(pha-tre);f+=.18*sin(2.*(pha-tre)+.6);
 return mix(1.34-1.20*mo+l.x*.10,.24+1.02*lon*f,bay);}
void canhBuom(inout vec3 l,out vec3 nn,float bay,float pha,float mo,float lon){
 if(abs(aBen)>.5){float a=dapCanh(l,bay,pha,mo,lon),a2=dapCanh(l+vec3(.03,0.,0.),bay,pha,mo,lon),az=dapCanh(l+vec3(0.,0.,.03),bay,pha,mo,lon);
  float vong=.05*sin(l.x*3.14)*(1.-smoothstep(.2,.75,abs(l.z)));vec3 q=vec3(l.x*cos(a),l.x*sin(a)+vong,l.z);float x2=l.x+.03;vec3 u=vec3(x2*cos(a2),x2*sin(a2)+vong,l.z)-q,v=vec3(l.x*cos(az),l.x*sin(az)+vong,l.z+.03)-q;
  nn=normalize(cross(v,u));l=q;l.x*=aBen;nn.x*=aBen;l.y+=.012;}else{nn=normal;l.y+=-.02*sin(l.z*5.)*bay*sin(pha);}}
mat3 khungBay(vec3 F,vec3 U){vec3 z=normalize(F),y=normalize(U-z*dot(U,z)),x=cross(y,z);return mat3(x,y,z);}
`;
const BAY = `attribute vec3 aGoc,aPhap;attribute vec4 aSo;attribute vec2 aLoai;uniform float uBay,uDi,uBung,uTan1;
vec3 duong(float t){float k=6.2832;return vec3(sin(t*k+aSo.x*k)*(6.4+4.4*aSo.y),2.5+aSo.z*3.8+sin(t*k*2.+aSo.w*k)*.9+.22*sin(t*k*9.+aSo.y*k),cos(t*k+aSo.x*k)*(3.9+3.4*aSo.w)+.6);}`;
const BAY_THAN = `
 vec3 l=position,nn;float bd=aSo.x*.5,b1=smoothstep(bd,bd+.5,uBung),d1=smoothstep(aSo.y*.5,aSo.y*.5+.5,uTan1),b2=smoothstep(bd,bd+.45,uBay),d2=smoothstep(aSo.y*.5,aSo.y*.5+.5,uDi);
 float b,di,s=1.;if(aLoai.y<.5){if(uBay>0.){b=b2;di=d2;s=smoothstep(0.,.12,b2);}else{b=b1;di=d1;}}else if(aLoai.y<1.5){b=b1;di=d2;}else{b=b2;di=d2;}
 float t=uT*(.017+.012*aSo.w)+aSo.z,pha=uT*(13.+5.*aSo.w)+aSo.x*40.,lon=(.42+.58*smoothstep(-.35,.25,sin(uT*.8+aSo.y*30.)));lon=mix(1.,lon,smoothstep(.9,1.,b));
 vec3 q0=duong(t),q1=duong(t+.0035),hv=normalize(q1-q0);vec3 q=mix(aGoc,q0,b);q+=aPhap*(.03+sin(b*3.1416)*1.1);q.y+=(sin(b*3.1416)*.9-.10*sin(pha)*lon)*step(.001,b);
 q+=vec3(16.*di*(aSo.z-.5),12.*di*di,-4.*di);
 float g=aSo.w*6.283;vec3 Fd=normalize(mix(vec3(sin(g),.9,.2),vec3(sin(g),0.,cos(g)),step(.5,aPhap.y)));vec3 toi=normalize(uMat-q);
 vec3 U1=normalize(vec3(0.,.9,0.)+toi*.62+vec3(hv.z,0.,-hv.x)*.30*sin(uT*.7+aSo.y*20.));vec3 F=normalize(mix(Fd,hv,smoothstep(0.,.35,b))),U=normalize(mix(aPhap,U1,smoothstep(0.,.4,b)));
 float mo=.5+.5*sin(uT*(.7+.8*aSo.y)+aSo.z*30.);mo=smoothstep(.05,.8,mo);canhBuom(l,nn,smoothstep(0.,.06,b),pha,mo,lon);
 mat3 K=khungBay(F,U);s*=(.40+.24*aSo.y)*(1.-smoothstep(.55,1.,di));vec3 vtB=q+K*l*s;vec3 npB=K*nn;
 vThan=1.-step(.5,abs(aBen));float o=aLoai.x;vC=vec2((mod(o,4.)+clamp(position.x,.002,.995))/4.,1.-(floor(o/4.)+.5-position.z/1.5)/2.);`;
const CHINH = `uniform vec3 uViTri,uHuong,uLen;uniform float uBayC,uLon,uCoC;`;
const CHINH_THAN = `
 vec3 l=position,nn;float pha=uT*11.;float mo=smoothstep(.0,.85,.5+.5*sin(uT*1.15-1.2));canhBuom(l,nn,uBayC,pha,mo,uLon);mat3 K=khungBay(uHuong,uLen);vec3 q=uViTri;q.y-=.09*sin(pha)*uBayC*uLon;vec3 vtB=q+K*l*uCoC;vec3 npB=K*nn;
 vThan=1.-step(.5,abs(aBen));vC=vec2(clamp(position.x,.002,.995),position.z/1.5+.5);`;

function vatLieu(U, bando, chinh) {
  const gan = (m, ten) => { m.customProgramCacheKey = () => 'mattica-buom' + ten + chinh; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uCanh: { value: bando } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uMat;\n' + DAU + (chinh ? CHINH : BAY)).replace('#include <beginnormal_vertex>', (chinh ? CHINH_THAN : BAY_THAN) + '\nvec3 objectNormal=npB;').replace('#include <begin_vertex>', (ten === 'bong' ? (chinh ? CHINH_THAN : BAY_THAN) : '') + '\nvec3 transformed=vtB;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCanh;uniform vec3 uNang,uDir;uniform float uManh;varying vec2 vC;varying float vThan;\nvec3 mauB;');
    if (ten === 'bong') s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vThan<.5&&texture2D(uCanh,vC).a<.5)discard;');
    else s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec4 a=texture2D(uCanh,vC);float w=max(fwidth(a.a),1e-4);if(vThan>.5)a=vec4(.030,.022,.020,1.);else{a.a=clamp((a.a-.5)/w+.5,0.,1.);if(a.a<.02)discard;float lu=dot(a.rgb,vec3(.3,.6,.1));a.rgb=max(mix(vec3(lu),a.rgb,1.25),0.);a.rgb*=mix(.55,1.15,smoothstep(.02,.22,lu));if(!gl_FrontFacing)a.rgb*=.72;}
diffuseColor.rgb=a.rgb;diffuseColor.a=a.a;mauB=a.rgb*(1.-vThan);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.42,.95,vThan);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{vec3 V=normalize(vViewPosition),D=normalize((viewMatrix*vec4(uDir,0.)).xyz);float nv=abs(dot(normal,V)),qua=max(-dot(normal,D),0.);
totalEmissiveRadiance+=mauB*uNang*qua*uManh*.15;                              /* nắng xuyên cánh */
totalEmissiveRadiance+=mauB*vec3(.55,.75,1.35)*pow(1.-nv,2.4)*.42+mauB*.08;}   /* ánh phấn đổi màu theo góc nhìn */`);
  }; return m; };
  const m = gan(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMapIntensity: 1.1, alphaToCoverage: true }), 'mat');
  const b = gan(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), 'bong'); return [m, b];
}

export function dungBuom(diem, U, nhe) {
  U.uMat ||= { value: new THREE.Vector3(0, 2, 20) };
  const nap = new THREE.TextureLoader(), G = new THREE.Group(), cho = [];
  const anh = (f, d) => { let xong; cho.push(new Promise(r => xong = r)); const t = nap.load(f, x => { d?.(x); xong(); }, undefined, xong); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  /* bầy: 0 bay lên rồi tản, 1 ở lại lượn quanh, 2 đậu trên chữ tới trưa */
  const n = nhe ? 40 : 84, r = gieo(12), g = new THREE.InstancedBufferGeometry(), b = khoiBuom(nhe ? 6 : 8, nhe ? 8 : 12); g.index = b.index; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.instanceCount = n;
  const goc = new Float32Array(n * 3), ph = new Float32Array(n * 3), so = new Float32Array(n * 4), lo = new Float32Array(n * 2), mat = diem.filter(d => d.n.z > .7 || d.n.y > .7), chon = [];
  for (let i = 0, dem = 0; i < n && dem < 4000; dem++) { const d = mat[r() * mat.length | 0], kc = i < n * .7 ? .55 : .3; if (chon.some(c => c.distanceTo(d.p) < kc) || Math.hypot(d.p.x + 5.62, d.p.y - 1.9) < 1.05) continue; chon.push(d.p); const nhom = i % 7 === 3 ? 2 : i % 5 === 1 ? 1 : 0;
    goc.set([d.p.x, d.p.y + CHAN, d.p.z], i * 3); ph.set(d.n.z > .7 ? [0, 0, 1] : [0, 1, 0], i * 3); so.set([r(), r(), r(), r()], i * 4); lo.set([[7, 1, 0, 3, 4, 5, 6, 2][i % 8], nhom], i * 2); i++; }
  for (const [k, a, c] of [['aGoc', goc, 3], ['aPhap', ph, 3], ['aSo', so, 4], ['aLoai', lo, 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, c));
  const [m, bong] = vatLieu(U, anh(`g4/buom${nhe ? '-n' : ''}.webp`), 0), bay = new THREE.Mesh(g, m); bay.customDepthMaterial = bong; bay.castShadow = !nhe; bay.frustumCulled = false; G.add(bay);
  /* con dẫn đường */
  const V = { uViTri: { value: new THREE.Vector3() }, uHuong: { value: new THREE.Vector3(0, 1, 0) }, uLen: { value: new THREE.Vector3(0, 0, 1) }, uBayC: { value: 0 }, uLon: { value: 1 }, uCoC: { value: .42 } };
  const [m2, b2] = vatLieu({ ...U, ...V }, anh('g4/buom-c.webp'), 1), chinh = new THREE.Mesh(khoiBuom(16, 22), m2); chinh.customDepthMaterial = b2; chinh.castShadow = true; chinh.frustumCulled = false; G.add(chinh);
  return { G, bay, chinh, V, nap: Promise.all(cho) };
}
