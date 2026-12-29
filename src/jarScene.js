import * as THREE from 'three';
import { jars } from './notes';

export function createJar(stage, { onShow, onBusy }) {
let active=null,t=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));stage.appendChild(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,100);
scene.add(new THREE.HemisphereLight(0xfff4ec,0x3b1830,.85));
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(3,5,4);scene.add(sun);
const jar=new THREE.Group(),spin=new THREE.Group();spin.add(jar);scene.add(spin);
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
const profile=new THREE.SplineCurve([[0,-2],[.7,-2],[1.15,-1.97],[1.4,-1.82],[1.52,-1.5],[1.55,-.8],[1.55,0],[1.54,.7],[1.47,1.15],[1.28,1.48],[1.08,1.68],[1,1.85],[1,2]].map(p=>new THREE.Vector2(...p))).getPoints(120);
const glass=new THREE.Mesh(new THREE.LatheGeometry(profile,128),new THREE.MeshPhongMaterial({color:0xcfe6ee,transparent:true,opacity:.22,shininess:120,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false}));
glass.renderOrder=2;jar.add(glass);
const ring=(r,y,c)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.06,16,128),mat(c));m.rotation.x=Math.PI/2;m.position.y=y;jar.add(m)};
ring(1,2,0xcfe6ee);ring(1.02,1.75,0xc0392b);
const lid=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.08,.35,128),mat(0xd9a35b,{metalness:.5,roughness:.35}));
lid.position.y=2.2;jar.add(lid);
const tex=draw=>{const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)};
const grain=tex(x=>{x.fillStyle='#fbf1da';x.fillRect(0,0,256,256);for(let k=0;k<1800;k++){x.fillStyle='rgba(140,105,60,'+Math.random()*.18+')';x.fillRect(Math.random()*256,Math.random()*256,2,1)}});
const swirl=tex(x=>{x.fillStyle='#f3e4c2';x.fillRect(0,0,256,256);x.strokeStyle='#8d6f47';x.lineWidth=9;x.beginPath();for(let a=0;a<25;a+=.1){const r=8+a*4.8;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}x.stroke()});
const cols=[0xf4a6b8,0xffd86b,0xa9cdf5,0xb8ddb0];
const rolls=Array.from({length:Math.max(...jars.map(j=>j.notes.length))},(_,i)=>{
  const g=new THREE.Group(),a=i*2.4,r=i%2?.75:.45;
  const side=mat(0xffffff,{map:grain,roughness:.95}),end=mat(0xffffff,{map:swirl,roughness:.95});
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.15,48,1),[side,end,end]));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.235,.205,1.15,24,1,true,0,1.5),mat(0xfff8e6,{map:grain,side:THREE.DoubleSide,roughness:.95})));
  const tie=new THREE.Group(),twine=mat(0x9c3f4f);g.add(tie);
  [-.04,.04].forEach(y=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.236,.018,8,48),twine);m.rotation.x=Math.PI/2;m.position.y=y;tie.add(m)});
  [-1,1].forEach(k=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.32,8),twine);m.position.set(k*.07,-.14,.25);m.rotation.z=k*.5;tie.add(m)});
  g.position.set(Math.cos(a)*r,-1.45+i*.165,Math.sin(a)*r);
  g.rotation.set(Math.sin(i*3)*.6,0,1.1+Math.sin(i*5)*.7);
  g.scale.setScalar(.68);
  g.userData={i,tie,home:g.position.clone(),q:g.quaternion.clone()};
  jar.add(g);return g});
const tints=[0x5fb8ff,0xff6f9f,0xa98bff];
const fill=(j,count)=>{const c=tints[j];glass.material.color.set(c);glass.material.opacity=.34;dots.forEach(d=>d.material.color.set(c));rolls.forEach((g,i)=>{g.visible=i<count;const r=[.3,.65,1][i%3],y=-1.45+i*2.9/Math.max(count-1,1);g.userData.home.set(Math.cos(i*2.4)*r,y,Math.sin(i*2.4)*r);g.position.copy(g.userData.home)})};
const dots=Array.from({length:36},(_,i)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.03+(i%3)*.018,12,12),new THREE.MeshBasicMaterial({transparent:true,opacity:.75}));
  const a=i*2.4,r=1.9+(i%5)*.25;d.position.set(Math.cos(a)*r,(i*.37)%6-2.5,Math.sin(a)*r);scene.add(d);return d});
fill(0,jars[0].notes.length);
const open=i=>{if(active)return;active=rolls[i];t=0;active.userData.shown=false;onBusy(true)};
let closing=false;
const shut=()=>{closing=true};
const ray=new THREE.Raycaster(),el=R.domElement;let down=null,moved=0;
el.onpointerdown=e=>{down=[e.clientX,e.clientY];moved=0;el.setPointerCapture(e.pointerId)};
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0);
el.onpointermove=e=>{if(!down||active)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=[e.clientX,e.clientY];moved+=Math.abs(dx)+Math.abs(dy);spin.rotateOnWorldAxis(Y,dx*.01);spin.rotateOnWorldAxis(X,dy*.01)};
el.onpointercancel=()=>down=null;
el.onpointerup=e=>{down=null;if(moved>8||active)return;const b=el.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},cam);
  const hit=ray.intersectObjects(rolls.filter(g=>g.visible),true)[0];if(hit){let o=hit.object;while(o.userData.i===undefined)o=o.parent;open(o.userData.i)}};
const ro=new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;
  cam.position.set(0,2,Math.max(9.5,6/cam.aspect));cam.lookAt(0,.3,0);cam.updateProjectionMatrix()}).observe(stage);
const ease=x=>{x=Math.min(Math.max(x,0),1);return x*x*(3-2*x)},clock=new THREE.Clock();
const up=new THREE.Vector3(0,3.2,0),front=new THREE.Vector3(),flat=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI/2));
let frame;
(function loop(){frame=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);
  if(!calm){const s=clock.elapsedTime;jar.position.y=Math.sin(s*1.4)*.12;jar.rotation.z=Math.sin(s*.8)*.03;
    dots.forEach((d,i)=>{d.position.y+=dt*(.2+(i%4)*.08);if(d.position.y>3.5)d.position.y=-2.5});
    rolls.forEach((g,i)=>{if(g!==active)g.position.y=g.userData.home.y+Math.sin(s*2+i*1.7)*.07})}
  if(active){const u=active.userData;t=closing?Math.max(t-dt*1.6,0):Math.min(t+dt*(calm?20:1),2.4);
    const lift=ease(t/.5),rise=ease((t-.4)/.8),come=ease((t-1.2)/.8);
    lid.position.set(lift*1.7,2.2+lift*.7,0);lid.rotation.z=-lift*.6;
    front.set(0,1,4);jar.worldToLocal(front);
    active.position.lerpVectors(u.home,up,rise).lerp(front,come);
    const face=jar.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(flat);
    active.quaternion.copy(u.q).slerp(face,come);
    u.tie.position.y=-ease((t-2)/.4)*1.2;u.tie.visible=t<2.35;
    if(t>=2.4&&!u.shown){u.shown=true;onShow(u.i)}
    if(closing&&t===0){active=null;closing=false;onBusy(false)}}
  R.render(scene,cam)})();
return { open, shut, fill,
  destroy() { cancelAnimationFrame(frame); ro.disconnect(); R.dispose(); R.domElement.remove(); } };
}
