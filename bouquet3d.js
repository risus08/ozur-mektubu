import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

function boot(){
const cv=document.getElementById('model');
const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene();
sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;
const cam=new THREE.PerspectiveCamera(32,1,.1,60);cam.position.set(0,.9,7.0);
sc.add(new THREE.HemisphereLight(0xffe6ee,0x6a2a45,1.6));const k=new THREE.DirectionalLight(0xfff0f4,2.4);k.position.set(3,5,5);sc.add(k);
const rim=new THREE.PointLight(0xff7aa8,40,14);rim.position.set(-4,2,-3);sc.add(rim);
const ctl=new OrbitControls(cam,cv);ctl.enableZoom=false;ctl.enablePan=false;ctl.enableDamping=true;ctl.target.set(0,.1,0);ctl.minPolarAngle=1.25;ctl.maxPolarAngle=1.75;
function size(){const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}size();addEventListener('resize',size);

let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const B=new THREE.Vector3(0,-1.7,0),C=new THREE.Vector3(0,.35,0),UP=new THREE.Vector3(0,1,0);
const mats={};
function mat(key,extra){return mats[key]||(mats[key]=new THREE.MeshPhysicalMaterial(Object.assign({vertexColors:true,side:THREE.DoubleSide,roughness:.55,sheen:1,sheenRoughness:.45,emissive:0x330a14,emissiveIntensity:.35},extra)))}
const col=(h)=>new THREE.Color(h);
function fix(g){const a=g.attributes.position.array;for(let i=0;i<a.length;i++)if(!isFinite(a[i]))a[i]=0;g.computeBoundingSphere();return g}

function petalGeo(w,h,c,tipLight){
 const g=new THREE.PlaneGeometry(w,h,14,12);g.translate(0,h/2,0);
 const p=g.attributes.position,cs=[];const dark=c.clone().multiplyScalar(.35),lite=c.clone().lerp(new THREE.Color(0xffffff),tipLight);
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i);const t=y/h;
  const wp=Math.max(0,Math.sin(Math.PI*(.12+.76*t)));x*=wp;
  const z=-(x*x)/w*1.3+h*.5*Math.pow(t,3.2)+(y<h*.05?0:0);
  p.setXYZ(i,x,y+(Math.abs(x)/w)*h*.06*t,z);
  const s=Math.min(1,t*1.6);const cc=dark.clone().lerp(c,s).lerp(lite,Math.pow(t,3)*.9);cs.push(cc.r,cc.g,cc.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();return fix(g)}

function makeRose(hex,R){
 const c=col(hex),g=new THREE.Group();const m=mat('rose'+hex,{sheenColor:c.clone().lerp(new THREE.Color(0xffffff),.5)});
 const L=[[3,.03,.5,.6,.04],[4,.08,.62,.72,.1],[5,.14,.8,.85,.28],[6,.22,.95,.95,.52],[7,.31,1.05,1.0,.82],[8,.4,1.15,1.0,1.1],[9,.49,1.2,.95,1.4]];
 L.forEach((l,i)=>{const [n,rho,w,h,lean]=l;
  for(let j=0;j<n;j++){const a=j*Math.PI*2/n+i*.85+(rnd()-.5)*.3;
   const pv=new THREE.Group();pv.rotation.y=a;
   const pm=new THREE.Mesh(petalGeo(w*R*.9,h*R*1.1,c,.18+i*.04),m);
   pm.position.set(0,-i*.055*R,rho*R);pm.rotation.x=lean+(rnd()-.5)*.12;pv.add(pm);g.add(pv)}});
 const cal=new THREE.Mesh(new THREE.SphereGeometry(R*.42,16,10),new THREE.MeshStandardMaterial({color:0x2d7a43,roughness:.7}));cal.scale.y=.6;cal.position.y=-R*.42;g.add(cal);
 return g}

function leafGeo(w,len,tone){
 const g=new THREE.PlaneGeometry(w,len,4,12);g.translate(0,len/2,0);const p=g.attributes.position,cs=[];
 const a=col(tone[0]),b=col(tone[1]);
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i);const t=y/len;
  const wp=Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(t,.75))),.8);x*=wp;
  const z=Math.abs(x)*.7-len*.18*t*t;p.setXYZ(i,x,y,z);
  const cc=a.clone().lerp(b,t*.8+(Math.abs(x)/w)*.6);cs.push(cc.r,cc.g,cc.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();return fix(g)}
const leafMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.55});
const stemMat=new THREE.MeshStandardMaterial({color:0x2f8a4a,roughness:.6});

function stemTo(p,rad){const mid=B.clone().lerp(p,.55).add(new THREE.Vector3(p.x*.05+.01,0,p.z*.05+.012));const cu=new THREE.CatmullRomCurve3([B.clone(),mid,p.clone()]);
 const m=new THREE.Mesh(fix(new THREE.TubeGeometry(cu,20,rad,6)),stemMat);m.position.copy(B).negate();return m}
function orient(o,dir){o.quaternion.setFromUnitVectors(UP,dir.clone().normalize())}

const root=new THREE.Group();sc.add(root);
const items=[]; // {g,delay}
function add(g,delay,dur=1.1){g.scale.setScalar(0);g.position.copy(B);const wrap=new THREE.Group();wrap.add(g);root.add(wrap);items.push({g:wrap,delay,dur})}

// leaves fan (first, behind)
for(let i=0;i<22;i++){
 const az=i*Math.PI*2/22+rnd()*.3,pol=1.0+rnd()*.5;
 const dir=new THREE.Vector3(Math.sin(pol)*Math.cos(az),Math.cos(pol)*.9+.1,Math.sin(pol)*Math.sin(az));
 const L=.8+rnd()*.5;const lm=new THREE.Mesh(leafGeo(.45+rnd()*.15,L,rnd()<.5?['#17512b','#4aa862']:['#1d6b36','#7bc67f']),leafMat);
 const gg=new THREE.Group();const base=C.clone().add(dir.clone().multiplyScalar(.45));base.y-=.35;
 lm.position.copy(base).sub(B);orient(lm,dir.clone().add(new THREE.Vector3(0,.35,0)));
 gg.add(lm);add(gg,.4+i*.03,1.0);
}
// gypsophila
for(let i=0;i<46;i++){
 const az=rnd()*Math.PI*2,pol=rnd()*1.35;const dir=new THREE.Vector3(Math.sin(pol)*Math.cos(az),Math.cos(pol),Math.sin(pol)*Math.sin(az));
 const p=C.clone().add(dir.multiplyScalar(1.28+rnd()*.25));const gg=new THREE.Group();
 gg.add(stemTo(p,.007));
 for(let j=0;j<9;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(.03+rnd()*.015,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}));
  s.position.copy(p).sub(B).add(new THREE.Vector3((rnd()-.5)*.22,(rnd()-.5)*.22,(rnd()-.5)*.22));gg.add(s)}
 add(gg,2.4+i*.025,.9)}
// roses on dome (fibonacci)
const pal=['#d3123f','#ff7aa2','#e2305f','#ffd0dc','#ff8a78','#b50f3c','#ff9db6','#fff1e8','#f06292','#c2185b'];
const N=26,ga=Math.PI*(3-Math.sqrt(5));
for(let i=0;i<N;i++){
 const y=1-(i+.5)/N*(1-Math.cos(1.42));const pol=Math.acos(y),az=i*ga;
 const dir=new THREE.Vector3(Math.sin(pol)*Math.cos(az),Math.cos(pol),Math.sin(pol)*Math.sin(az));
 const R=.3+rnd()*.07;const p=C.clone().add(dir.clone().multiplyScalar(1.12));
 const rose=makeRose(pal[(i*7+(rnd()*2|0))%pal.length],R);rose.position.copy(p).sub(B);orient(rose,dir);
 const gg=new THREE.Group();gg.add(stemTo(p.clone().sub(dir.clone().multiplyScalar(R*.5)),.022));gg.add(rose);
 add(gg,.7+i*.085,1.2)}
// wrapping cone + ribbon
const wrap=new THREE.Group();
const paper=new THREE.MeshStandardMaterial({color:0xf49ab8,emissive:0x5a1a30,emissiveIntensity:.5,roughness:.8,side:THREE.DoubleSide});
const cone=new THREE.Mesh(new THREE.CylinderGeometry(1.02,.06,1.8,64,1,true),paper);cone.position.y=-.8;wrap.add(cone);
const fold=new THREE.Mesh(new THREE.CylinderGeometry(1.04,.065,1.8,48,1,true,-1.2,2.4),new THREE.MeshStandardMaterial({color:0xfff2f5,roughness:.75,side:THREE.DoubleSide}));fold.position.y=-.8;wrap.add(fold);
const rib=new THREE.MeshStandardMaterial({color:0xc9163f,roughness:.35,metalness:.1});
const ry=-.78,rr=1.02*((ry+1.7)/1.8)+.03;
const band=new THREE.Mesh(new THREE.TorusGeometry(rr,.05,10,64),rib);band.rotation.x=Math.PI/2;band.position.y=ry;wrap.add(band);
[-1,1].forEach(s=>{const lp=new THREE.Mesh(new THREE.TorusGeometry(.2,.05,10,32),rib);lp.scale.set(1.3,1,.6);lp.position.set(s*.25,ry,rr+.04);lp.rotation.z=s*-.5;wrap.add(lp);
 const tl=new THREE.Mesh(new THREE.BoxGeometry(.09,.5,.015),rib);tl.position.set(s*.1,ry-.3,rr+.05);tl.rotation.z=s*.18;wrap.add(tl)});
const kn=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),rib);kn.position.set(0,ry,rr+.07);wrap.add(kn);
wrap.scale.setScalar(0);wrap.position.copy(B);const wr=new THREE.Group();wr.add(wrap);root.add(wr);
wrap.children.forEach(c=>c.position.y-=0);
// wrap's children are positioned in world coords relative to origin -> offset so origin is B
wrap.children.forEach(c=>c.position.sub(B));
items.push({g:wr,delay:0,dur:1.2,wrapMode:true});

const ease=t=>{t=Math.max(0,Math.min(1,t));const c1=1.5;return 1+(c1+1)*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
const t0=performance.now();
cv.classList.add('on');document.querySelector('.bouquet-wrap').classList.add('hide');
(function loop(){const t=(performance.now()-t0)/1000;
 items.forEach(it=>{const s=ease((t-it.delay)/it.dur);it.g.children[0].scale.setScalar(Math.max(.0001,s))});
 const e=Math.min(1,t/6);root.rotation.y=(1-ease(Math.min(1,t/4)))*-1.2+Math.sin(t*.45)*.3*e;
 root.position.y=Math.sin(t*1.1)*.03;
 ctl.update();r.render(sc,cam);requestAnimationFrame(loop)})();
}
try{boot()}catch(e){console.warn('3D yok, SVG buket gösteriliyor',e)}

