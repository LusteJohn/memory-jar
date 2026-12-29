export function newYear(){
  document.getElementById('ny').textContent='Happy New Year 2027!';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
  const c=document.createElement('canvas'),x=c.getContext('2d');
  c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6';document.body.appendChild(c);
  const colors=['#ffd86b','#ff6f9f','#5fb8ff','#a98bff','#fff4ec'];let sparks=[],next=0,frame;
  (function loop(t=0){frame=requestAnimationFrame(loop);
    if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
    x.clearRect(0,0,c.width,c.height);
    if(t>next){next=t+900+Math.random()*900;const cx=c.width*(.15+Math.random()*.7),cy=c.height*(.08+Math.random()*.35),col=colors[Math.floor(Math.random()*5)];
      for(let i=0;i<42;i++){const a=i/42*6.283,v=1+Math.random()*2.2;sparks.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,col})}}
    sparks=sparks.filter(p=>p.life>0);
    for(const p of sparks){p.x+=p.vx;p.y+=p.vy;p.vx*=.98;p.vy=p.vy*.98+.03;p.life-=.014;x.globalAlpha=Math.max(p.life,0);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,2.2,0,6.283);x.fill()}
  })();
  return ()=>{cancelAnimationFrame(frame);c.remove()};
}
