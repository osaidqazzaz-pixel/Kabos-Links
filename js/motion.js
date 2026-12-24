function kabosFX(){
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
 const canvas=$('#snow'), ctx=canvas.getContext('2d'), toggle=$('#fx')
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let on=!media.matches, w,h,dots=[],frame,last=0,mouse=null,tilt
 try{if(localStorage.getItem('kabosSnowV2')==='off') on=false}catch{}
 let winter=true,level=0,target=0,melting=false,drift=0,flurry=[]
 const season=$('#season'),replay=$('#replay')
 try{winter=localStorage.getItem('kabosWinter')!=='no'}catch{}
 function theme(){
  document.body.classList.toggle('winter',winter)
  season.textContent=winter?'☀ المظهر الأصلي':'❄ المظهر الشتوي'
  season.setAttribute('aria-pressed',String(winter))
 }
 function bank(x,k){
  const u=x/w
  return h-level*(.61+.14*Math.sin(8*u+k)+.11*Math.cos(16*u+k*3)+.07*Math.cos(27*u+k)+.16*Math.cos(6.28*u))*(1-k*.23)
 }
 function landscape(dt){
  level+=(target-level)*Math.min(1,dt*(melting?6:2.8))
  ctx.shadowBlur=0
  for(let k=0;k<3;k++){
   const g=ctx.createLinearGradient(0,h-Math.max(1,level*(1-k*.23)),0,h)
   g.addColorStop(0,['#7eb9ef','#bedfff','#f4fdff'][k]);g.addColorStop(1,['#15315b','#24558e','#578bc6'][k])
   ctx.beginPath();ctx.moveTo(0,h)
   for(let i=0;i<=200;i++){const x=w*i/200;ctx.lineTo(x,bank(x,k))}
   ctx.lineTo(w,h);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#e6faffdc';ctx.lineWidth=1.3;ctx.stroke()
  }
  flurry=flurry.filter(p=>p.life>0)
  for(const p of flurry){
   p.life-=dt;p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=dt*235
   ctx.fillStyle='rgba(200,239,255,'+Math.max(0,p.life)+')'
   ctx.fillRect(p.x,p.y,2.7,2.7)
  }
 }
 function scatter(x,y){
  if(flurry.length>85)return
  for(let i=0;i<9;i++)flurry.push({x,y,dx:Math.random()*200-100,dy:-40-Math.random()*125,life:.5+Math.random()*.5})
 }
 function resize(){
  w=canvas.parentElement.clientWidth||1280;h=canvas.parentElement.clientHeight||720
  const scale=Math.min(devicePixelRatio||1,1.5)
  canvas.width=w*scale;canvas.height=h*scale
  ctx?.setTransform(scale,0,0,scale,0,0)
  dots=Array.from({length:Math.min(200,Math.ceil(w*h/5200))},()=>({
   x:Math.random()*w,y:Math.random()*h,r:.75+Math.random()*1.85,
   vx:0,vy:0,phase:Math.random()*6.28
  }))
 }
 function draw(t){
  if(!winter||!on||document.hidden||!ctx)return
  frame=requestAnimationFrame(draw)
  if(t-last<30)return
  const dt=Math.min(.05,(t-last)/1000);last=t
  ctx.clearRect(0,0,w,h);landscape(dt);drift*=.94;if(melting&&level<2)return
  if(mouse){
   const g=ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,175)
   g.addColorStop(0,'#007bff20');g.addColorStop(1,'#007bff00')
   ctx.fillStyle=g;ctx.fillRect(mouse.x-175,mouse.y-175,350,350)
  }
  for(const p of dots){
   if(mouse){
    const dx=p.x-mouse.x,dy=p.y-mouse.y,r=Math.hypot(dx,dy)||1
    if(r<115){const k=(115-r)*dt*8/r;p.vx+=dx*k;p.vy+=dy*k}
   }
   p.vx*=.89;p.vy*=.89
   p.x=(p.x+(p.vx+drift+12*Math.sin(t/1500+p.phase))*dt+w)%w
   p.y=(p.y+(p.vy+24+p.r*19)*dt+h)%h
   if(p.y>=bank(p.x,0)){p.y=0;p.x=Math.random()*w}
   ctx.fillStyle=p.r>1.9?'#e5f7ffdf':'#89c8ffab'
   ctx.shadowColor='#37a6ff';ctx.shadowBlur=p.r>1.9?6:0
   if(p.r>2.38){
    ctx.strokeStyle='#d6f3ffce';ctx.lineWidth=1;ctx.beginPath()
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3+p.phase+t*.00025
     ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(a)*5,p.y+Math.sin(a)*5)
    }
    ctx.stroke();continue
   }
   ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,2*Math.PI);ctx.fill()
  }
 }
 function reset(){mouse=null;tilt?.style.removeProperty('rotate');tilt=null}
 function sync(){
  cancelAnimationFrame(frame);reset()
  document.body.classList.toggle('still',!on)
  toggle.textContent=on?'❄ إيقاف الحركة':'❄ تشغيل الحركة'
  toggle.setAttribute('aria-pressed',String(on))
  canvas.hidden=!on||!winter
  if(on&&winter&&!document.hidden)frame=requestAnimationFrame(draw)
 }
 toggle.onclick=()=>{on=!on;sync();try{localStorage.setItem('kabosSnowV2',on?'on':'off')}catch{}}
 media.addEventListener('change',()=>{on=!media.matches;sync()})
 addEventListener('resize',resize);document.addEventListener('visibilitychange',sync)
 document.addEventListener('pointermove',e=>{
  if(!on||e.pointerType==='touch')return
  const rect=canvas.parentElement.getBoundingClientRect()
  mouse={x:(e.clientX-rect.left)*w/rect.width,y:(e.clientY-rect.top)*h/rect.height}
  if(winter&&mouse.y>=bank(mouse.x,0)-6)scatter(mouse.x,mouse.y)
  const card=e.target.closest('.cover-logo,.gallery-card,.persona,.price-card,.swot-cell')
  if(tilt!==card)tilt?.style.removeProperty('rotate')
  tilt=card
  if(card&&!document.activeElement.isContentEditable){
   const r=card.getBoundingClientRect()
   card.style.rotate=(.5-(mouse.y-r.top)/r.height)+' '+((mouse.x-r.left)/r.width-.5)+' 0 3deg'
  }
 })
 document.documentElement.addEventListener('pointerleave',reset)
 document.addEventListener('pointerdown',e=>{
  if(!on||e.target.closest('input,textarea,[contenteditable=true]'))return
  dots.slice(0,9).forEach((p,i)=>{p.x=mouse?.x??w/2;p.y=mouse?.y??h/2;p.vx=300*Math.cos(i*.698);p.vy=300*Math.sin(i*.698)})
 })
 function mount(){
  const slide=$('.slide.active')
  if(slide){slide.prepend(canvas);reset();resize()
   const n=Number(slide.dataset.slide)
   target=n===16?86:2+2.4*n
   drift=n===1?0:240
   if(n===1)level=0}
 }
 theme();mount();sync()
 season.onclick=()=>{
  winter=!winter;theme();mount();sync()
  try{localStorage.setItem('kabosWinter',winter?'yes':'no')}catch{}
 }
 replay.onclick=()=>{
  if(melting)return
  melting=true;target=0;flurry=[]
  setTimeout(()=>{
   melting=false;level=0;$('#timer-reset').click()
   $('.nav-item[data-go="1"]').click()
  },on&&winter?850:0)
 }
 const menu=$('#quick');menu.replaceChildren()
 all('.nav-item').forEach(b=>menu.add(new Option(b.firstElementChild.textContent+' · '+b.lastElementChild.textContent,b.dataset.go)))
 menu.onchange=()=>$('.nav-item[data-go="'+menu.value+'"]').click()
 function refresh(){
  mount()
  menu.value=$('.slide.active').dataset.slide
  all('.slide.active .panel,.slide.active .point,.slide.active .stat').forEach((el,i)=>el.style.animationDelay=Math.min(i*55,300)+'ms')
 }
 new MutationObserver(refresh).observe($('#slide-counter'),{childList:true,subtree:true})
 refresh()
 const dialog=$('#quote'),msg=$('#msg')
 function request(card){
  const plan=card?card.querySelector('h3').textContent+' ('+card.querySelector('.price').textContent+')':'خدمات تصميم المواقع والتسويق'
  msg.value='مرحباً كابوس، حاب أستفسر عن '+plan+'، شو المتطلبات ومدة التنفيذ؟'
  $('#feedback').textContent='';dialog.showModal()
 }
 all('.price-card').forEach(c=>c.querySelector('.ask').onclick=()=>request(c))
 $('#chat').onclick=()=>request()
 $('#copy').onclick=async()=>{
  msg.select()
  try{await navigator.clipboard.writeText(msg.value);$('#feedback').textContent='تم نسخ الرسالة'}
  catch{$('#feedback').textContent='انسخ النص المحدد باستخدام Ctrl+C'}
 }
 $('#share').onclick=()=>window.open('https://wa.me/970599513539?text='+encodeURIComponent(msg.value),'_blank','noopener,noreferrer')
 $('#start').onclick=()=>$('.nav-item[data-go="2"]').click()
}
kabosFX()
