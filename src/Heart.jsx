import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createHeart(el){
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(180,160);el.appendChild(R.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,180/160,.1,100);cam.position.z=8.5;
  const s=new THREE.Shape();s.moveTo(0,-1.8);
  s.bezierCurveTo(-.5,-1.2,-2.2,-.2,-2.2,.8);s.bezierCurveTo(-2.2,2.2,-.4,2.3,0,1.1);
  s.bezierCurveTo(.4,2.3,2.2,2.2,2.2,.8);s.bezierCurveTo(2.2,-.2,.5,-1.2,0,-1.8);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:true,bevelThickness:.45,bevelSize:.3,bevelSegments:12,curveSegments:48});geo.center();
  const mesh=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:0xff4f86,shininess:90,specular:0xffd0dd}));scene.add(mesh);
  scene.add(new THREE.HemisphereLight(0xffffff,0x5a1838,.8));const sun=new THREE.DirectionalLight(0xffffff,.6);sun.position.set(3,4,5);scene.add(sun);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let frame;
  (function loop(t=0){frame=requestAnimationFrame(loop);if(!calm){mesh.rotation.y=t*.0012;const k=1+Math.pow(Math.max(0,Math.sin(t*.005)),8)*.08;mesh.scale.set(k,k,k)}R.render(scene,cam)})();
  return ()=>{cancelAnimationFrame(frame);geo.dispose();R.dispose();R.domElement.remove()};
}

export default function Heart() {
  const el = useRef(null);
  useEffect(() => {
    try { return createHeart(el.current); } catch { el.current.textContent = '♥'; }
  }, []);
  return <div className="big" ref={el} aria-hidden="true" />;
}
