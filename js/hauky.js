/* Hậu kỳ: quầng sáng, tia nắng, chỉnh màu, tan ô vuông */
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const lam = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
export class HauKy {
  constructor(U, mau) {
    const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: mau }); this.a = new THREE.WebGLRenderTarget(8, 8, o); this.b = new THREE.WebGLRenderTarget(8, 8, o); this.c = new THREE.WebGLRenderTarget(8, 8, o); this.d = new THREE.WebGLRenderTarget(8, 8, o);
    this.canh = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.tam.frustumCulled = false; this.canh.add(this.tam);
    this.sang = lam('uniform sampler2D t;varying vec2 v;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*px;c+=min(texture2D(t,v+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.15,2.6,l),1.);}', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.nhoe = lam('uniform sampler2D t;uniform vec2 h;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.2270;c+=(texture2D(t,v+h*1.3846).rgb+texture2D(t,v-h*1.3846).rgb)*.3162;c+=(texture2D(t,v+h*3.2308).rgb+texture2D(t,v-h*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, h: { value: new THREE.Vector2() } });
    this.tia = lam('uniform sampler2D t;uniform vec2 s;varying vec2 v;void main(){vec2 d=(s-v)/26.;vec2 q=v;vec3 c=vec3(0.);float w=1.;for(int i=0;i<22;i++){q+=d;c+=texture2D(t,q).rgb*w;w*=.93;}gl_FragColor=vec4(c*.055,1.);}', { t: { value: null }, s: { value: new THREE.Vector2(.5, .5) } });
    this.cuoi = lam(`uniform sampler2D t,q,q2,r;uniform float uTia,uTan,uDem,uTi,uT;uniform vec3 uTanMau;varying vec2 v;
float bam(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 nenMau(vec3 c){float a=.8-.04,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<a)return c;float k=1.-a,n=1.-k*k/(p+k-a);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){vec3 c=texture2D(t,v).rgb;c+=texture2D(q,v).rgb*.34+texture2D(q2,v).rgb*.46;c+=texture2D(r,v).rgb*uTia;
 c*=mix(1.02,1.08,uDem);c=nenMau(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.16);
 c=pow(max(c,0.),vec3(1./2.2));vec2 w=v-.5;c*=1.-dot(w,w)*.16;c+=(bam(v*917.+fract(uT))-.5)*.012;
 if(uTan>0.){vec2 g=vec2(16.,16./uTi);float h=bam(floor(v*g)+3.);float k=step(h*.8+(1.-v.y)*.2,uTan*1.02);c=mix(c,uTanMau,k);}
 gl_FragColor=vec4(c,1.);}`, { t: { value: this.rt.texture }, q: { value: this.a.texture }, q2: { value: this.c.texture }, r: { value: this.d.texture }, uTia: { value: 0 }, uTan: { value: 0 }, uTanMau: { value: new THREE.Color('#fff6ec') }, uDem: U.uDem, uTi: { value: 1.6 }, uT: U.uT });
    this.cuoi.uniforms.uTanMau.value.convertLinearToSRGB();
  }
  co(w, h) { this.rt.setSize(w, h); const a = Math.max(8, w >> 2), b = Math.max(8, h >> 2); for (const k of ['a', 'b', 'd']) this[k].setSize(a, b); this.c.setSize(a, b); this.cuoi.uniforms.uTi.value = w / h; }
  buoc(R, m, ra) { this.tam.material = m; R.setRenderTarget(ra); R.render(this.canh, this.cam); }
  ve(R, canh, cam, nangMH, tia) {
    R.setRenderTarget(this.rt); R.clear(); R.render(canh, cam); const { sang: S, nhoe: N } = this, w = this.a.width, h = this.a.height;
    S.uniforms.t.value = this.rt.texture; S.uniforms.px.value.set(.5 / w, .5 / h); this.buoc(R, S, this.a);
    if (tia > .01) { this.tia.uniforms.t.value = this.a.texture; this.tia.uniforms.s.value.copy(nangMH); this.buoc(R, this.tia, this.d); }
    const mo = (tu, den, k) => { N.uniforms.t.value = tu.texture; N.uniforms.h.value.set(k / w, 0); this.buoc(R, N, this.b); N.uniforms.t.value = this.b.texture; N.uniforms.h.value.set(0, k / h); this.buoc(R, N, den); };
    mo(this.a, this.a, 1); mo(this.a, this.c, 2.6); mo(this.c, this.c, 5.5);
    this.cuoi.uniforms.uTia.value = tia; this.buoc(R, this.cuoi, null);
  }
}
