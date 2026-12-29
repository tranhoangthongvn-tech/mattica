/* Dựng khối chữ Mattica và vật liệu đổi theo giờ: đá, cỏ, nhựa trong, sơn, tường lên đèn */
import * as THREE from 'three';
import { NET, GLSL_NHIEU, gieo } from './nen.js';

export const DAY = 1.15, CHAN = .26;

function gop(ds) {
  let n = 0; ds.forEach(g => n += g.attributes.position.count);
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), k = new Float32Array(n); let o = 0;
  ds.forEach((g, i) => { p.set(g.attributes.position.array, o * 3); q.set(g.attributes.normal.array, o * 3); k.fill(i, o, o + g.attributes.position.count); o += g.attributes.position.count; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('aChu', new THREE.BufferAttribute(k, 1)); return g;
}

export function khoiChu(net) {
  const ds = NET.map(d => {
    const s = new THREE.ShapePath();
    d.split(';').forEach(c => { const v = c.slice(1).trim().split(' ').map(Number); if (c[0] === 'M') s.moveTo(...v); else if (c[0] === 'L') s.lineTo(...v); else if (c[0] === 'Q') s.quadraticCurveTo(...v); else s.bezierCurveTo(...v); });
    const g = new THREE.ExtrudeGeometry(s.toShapes(false), { depth: DAY - .2, bevelEnabled: true, bevelThickness: .1, bevelSize: .075, bevelOffset: -.05, bevelSegments: net ? 4 : 2, curveSegments: net ? 9 : 5 });
    g.translate(0, 0, -(DAY - .2) / 2); return g.index ? g.toNonIndexed() : g;
  });
  return gop(ds);
}

/* rải điểm đều trên mặt khối, ưu tiên mặt trên và mặt trước */
export function raiDiem(geo, soLuong, hat, loc) {
  const p = geo.attributes.position, n = geo.attributes.normal, r = gieo(hat), cong = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(); let tong = 0;
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); N.fromBufferAttribute(n, i);
    const s = B.sub(A).cross(C.sub(A)).length() / 2; tong += s * loc(N); cong.push(tong);
  }
  const out = [];
  for (let k = 0; k < soLuong; k++) {
    const t = r() * tong; let a = 0, b = cong.length - 1; while (a < b) { const m = a + b >> 1; cong[m] < t ? a = m + 1 : b = m; }
    let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    A.fromBufferAttribute(p, a * 3); B.fromBufferAttribute(p, a * 3 + 1); C.fromBufferAttribute(p, a * 3 + 2); N.fromBufferAttribute(n, a * 3);
    out.push({ p: new THREE.Vector3().copy(A).addScaledVector(B.sub(A), u).addScaledVector(C.sub(A), v), n: N.clone() });
  }
  return out;
}

export function vatLieuChu(U) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .6, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.15, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420] });
  m.customProgramCacheKey = () => 'mattica-chu';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aChu;varying vec3 vO;varying vec3 vNO;varying float vChu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vNO=normal;vChu=aChu;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vO;varying vec3 vNO;varying float vChu;
uniform float uCo,uKinh,uSon,uTuong,uDen,uT;uniform vec3 uMau[11];
${GLSL_NHIEU}
vec3 kNhua,kSang;float kMo,kBong,kNgoc;
vec3 mauSon(float k){k=mod(k,11.);int a=int(floor(k)),b=int(mod(floor(k)+1.,11.));vec3 x=uMau[0],y=uMau[0];for(int i=0;i<11;i++){if(i==a)x=uMau[i];if(i==b)y=uMau[i];}return mix(x,y,smoothstep(.42,.58,fract(k)));}
float hop(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 o=vO;vec3 an=abs(vNO);vec2 mp=an.z>.6?o.xy:(an.x>an.y?o.zy:o.xz);
  float ch=floor(vChu+.5);float g1=fbm(mp*2.6+ch*7.),g2=nh(mp*17.),vet=smoothstep(.5,.62,fbm(vec2(mp.x*.7,mp.y*4.2)+ch*3.));
  /* đá ngọc: xanh bạc hà, vân sữa */
  vec3 da=mix(vec3(.0,.44,.36),vec3(.10,.78,.60),g1);da=mix(da,vec3(.70,.98,.86),vet*.22);da=mix(da,vec3(.0,.24,.28),smoothstep(.62,.75,fbm(mp*1.3+ch*5.+9.))*.3);
  kMo=.30+.12*g2;kBong=.7;kSang=vec3(0.);vec3 c=da;
  /* cỏ */
  float lan=smoothstep(0.,.16,uCo*1.25-.1-fbm(o.xy*.55+3.)*.75-(.5-o.x/26.)*.32);
  vec3 co=mix(vec3(.10,.27,.10),vec3(.27,.46,.13),g1*g2*1.8);c=mix(c,co,lan);kMo=mix(kMo,.95,lan);kBong*=1.-lan;kNgoc=1.-lan;
  /* nhựa acetate trong, màu chuyển ngang như ánh nắng qua tròng */
  float k=smoothstep(0.,.14,uKinh*1.25-.08-(o.y/2.7)*.55-fbm(o.xy*.9)*.42);
  float tx=o.x/12.4+.5+(.10*sin(o.y*1.7+uT*.25)+.07*(fbm(o.xy*1.1+uT*.03)-.5));
  vec3 nhua=tx<.34?mix(vec3(1.,.20,.05),vec3(1.,.47,.04),tx/.34):tx<.67?mix(vec3(1.,.47,.04),vec3(1.,.26,.42),(tx-.34)/.33):mix(vec3(1.,.26,.42),vec3(.05,.70,.68),(tx-.67)/.33);
  c=mix(c,nhua,k);kMo=mix(kMo,.07,k);kBong=mix(kBong,1.,k);
  /* sơn 11 màu chảy từ trên xuống */
  float gi=fbm(vec2(o.x*2.3,o.y*.35))*1.25+nh(vec2(o.x*9.,1.))*.22,sy=smoothstep(0.,.05,uSon*5.2-(2.9-o.y)-gi*uSon*(1.-uSon)*3.2-.05);
  vec2 w=vec2(o.x*.42,o.y*.5)+vec2(fbm(o.xy*.8+uT*.035),fbm(o.yx*.9-uT*.03+4.))*1.5;
  float kk=(w.x+w.y*.65+an.y*.4)*2.1+uT*.06;vec3 son=mauSon(kk+20.);
  c=mix(c,son,sy);kMo=mix(kMo,.14,sy);kBong=mix(kBong,1.,sy);k*=1.-sy;
  /* tường nhà phố, cửa sổ lên đèn */
  float tw=smoothstep(0.,.05,uTuong*1.2-.1-(1.-o.y/2.7)*.5-nh(vec2(floor(o.x*3.),floor(o.y*3.)))*.4);
  vec3 tuong=mix(vec3(.93,.62,.45),vec3(.97,.72,.60),step(.5,fract(ch*.5)))*(.9+.14*g1);vec3 hat=vec3(0.);
  if(an.y<.5){vec2 o2=an.z>.6?o.xy:vec2(o.z*1.02+.02,o.y);vec2 q=o2*vec2(3.1,2.3)+vec2(.5,.52),id=floor(q),f=fract(q)-.5;float s=hop(f,vec2(.15,.24))-.03,v=1.-smoothstep(0.,.03,s),kh=1.-smoothstep(.0,.03,s-.055);
    float h=bam(id+ch*3.1+floor(an.x*3.+.5)*9.),bat=smoothstep(h*.85,h*.85+.08,uDen);float soi=smoothstep(.02,.05,abs(f.x))*smoothstep(.02,.05,abs(f.y-.05));
    tuong=mix(tuong,vec3(1.,.95,.86),kh*.35);tuong=mix(tuong,vec3(.10,.20,.22),v);vec3 dm=mix(vec3(1.,.62,.22),h>.8?vec3(.35,.95,.85):h>.6?vec3(1.,.42,.40):vec3(1.,.74,.34),.75);hat=dm*v*soi*bat*(1.5+1.*h);}
  { float vat=smoothstep(.12,.35,an.z)*(1.-smoothstep(.90,.985,an.z));vec3 ne=mix(vec3(1.,.36,.20),vec3(.12,.92,.80),smoothstep(-6.,6.,o.x));hat+=ne*vat*step(0.,vNO.z)*smoothstep(.35,1.,uDen)*3.2; }
  tuong*=mix(1.,1.5,uDen);
  c=mix(c,tuong,tw);kMo=mix(kMo,.8,tw);kBong=mix(kBong,.06,tw);k*=1.-tw;kSang+=hat*tw;kNhua=nhua*k;
  diffuseColor.rgb=c*mix(1.,.55,k); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kMo;')
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=kBong;\n#ifdef USE_IRIDESCENCE\nmaterial.iridescence*=kNgoc*.55;\n#endif')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float fr=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=kSang+kNhua*(.34+.75*pow(fr,1.6)); }`);
  };
  return m;
}
