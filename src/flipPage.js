export function flipPage(title,back,swap){
  if(document.getElementById('sheet'))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return}
  const s=document.createElement('div');s.id='sheet';s.textContent=title;document.body.appendChild(s);
  const turn=a=>'perspective(1600px) rotateY('+a+'deg)',opt={duration:650,easing:'ease-in-out',fill:'forwards'};
  s.animate([{transform:turn(back?-105:105),filter:'brightness(.55)'},{transform:turn(0),filter:'brightness(1)'}],opt).onfinish=()=>{
    swap();
    setTimeout(()=>{s.animate([{transform:turn(0),filter:'brightness(1)'},{transform:turn(back?105:-105),filter:'brightness(.55)'}],opt).onfinish=()=>s.remove()},350);
  };
}
