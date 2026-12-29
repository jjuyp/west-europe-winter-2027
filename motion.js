const quiet=matchMedia('(prefers-reduced-motion: reduce)'), nav=document.querySelector('nav'), cache=new WeakMap()
let typing
function typeSearch(e){
 clearTimeout(typing)
 if(!e.isComposing)typing=setTimeout(refresh,95)
}
function searchText(p){
 if(!cache.has(p))cache.set(p,fold([p.id,p.n,p.en,p.c,p.t,p.r,p.alias,p.d,p.q,p.g].join(' ')))
 return cache.get(p)
}
const panoramas=[
 [7,'冬日，漫遊西歐','從科爾馬的水巷，走到阿姆斯特丹的運河。','WESTERN EUROPE'],
 [1,'走進城牆裡的冬日','羅滕堡 · 半木造老城','DEUTSCHLAND'],
 [7,'沿著小威尼斯慢慢走','科爾馬 · 阿爾薩斯','FRANCE'],
 [11,'在山谷間仰望古堡','維安登 · 烏爾河谷','LUXEMBOURG'],
 [14,'穿過鐘樓下的石板巷','布魯日 · 運河古城','BELGIË'],
 [19,'追著風車走到水邊','桑斯安斯 · 風車村','NEDERLAND']
]
function panorama(){
 let j=countries.indexOf(country)+1,[file,title,caption,tag]=panoramas[j]
 return `<section class="hero"><img fetchpriority="high" class="scenery" alt="" src="old/photos/${file}.webp"><div class="wrap">
 <small>WINTER 2027 <i></i> ${tag}</small><h1>${title}</h1><p>${caption}</p>
 <div class="herofoot"><button onclick="stayGuide()">推薦住宿區域 ↘</button> ${j?caption.split(" · ")[0]:"Colmar, Alsace"}</div>
 <div class="turn"><button aria-label="上一個國家" onclick="turn(-1)">←</button><b>${j?pad(j)+' / 05　'+country:'五國全覽'}</b><button aria-label="下一個國家" onclick="turn(1)">→</button></div></div></section>`
}
function turn(d){region(countries[(countries.indexOf(country)+1+d+6)%6-1]||'');document.querySelectorAll('.turn button')[d>0?1:0].focus({preventScroll:true})}
function play(el,frames,duration){
 if(!el||!el.animate||quiet.matches||document.hidden)return
 el.getAnimations().filter(a=>a.id==='journal').forEach(a=>a.cancel())
 el.animate(frames,{id:'journal',duration,easing:'cubic-bezier(.2,.72,.2,1)'})
}
function enter(el){play(el,[{opacity:.52,transform:'translateY(6px)'},{opacity:1,transform:'none'}],230)}
function pulse(el){play(el,[{transform:'scale(.9)'},{transform:'scale(1.06)'},{transform:'none'}],260)}
document.addEventListener('click',e=>pulse(e.target.closest('.fav')))
nav.innerHTML=pages.map((s,i)=>`<button onclick="go(${i})">${s}</button>`).join('')+'<i aria-hidden="true"></i>'
const line=nav.lastElementChild,tabs=[...nav.querySelectorAll('button')]
let raf=0,segment
// Ola-style cubic Hermite interpolation. Reuse velocity when a new tab interrupts.
function at(t){
 let {start,x,v,end}=segment,u=Math.min(1,Math.max(0,(t-start)/260)),delta=end-x
 return {x:x+delta*u*u*(3-2*u)+260*v*u*(1-u)**2,v:delta*6*u*(1-u)/260+v*(1-u)*(1-3*u),done:u===1}
}
function frame(t){
 let p=at(t)
 line.style.transform='translate3d('+p.x+'px,0,0)'
 raf=p.done?0:requestAnimationFrame(frame)
}
function aim(snap=false){
 let button=tabs[page===4?6:page],end=button.offsetLeft+(button.offsetWidth-32)/2,t=performance.now()
 if(!snap&&segment?.end===end)return
 cancelAnimationFrame(raf)
 let p=segment?at(t):null
 segment={...(!p||snap||quiet.matches||document.hidden?{x:end,v:0}:p),start:t,end}
 frame(segment.x===end?t+260:t)
}
function markTab(){
 tabs.forEach((b,i)=>{b.classList.toggle('active',(page===4?6:page)===i);if((page===4?6:page)===i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 if(tabs[page===4?6:page])nav.scrollLeft=tabs[page===4?6:page].offsetLeft-nav.offsetLeft-(nav.clientWidth-tabs[page===4?6:page].offsetWidth)/2;aim()
}
window.addEventListener('resize',()=>aim(true))
document.fonts.ready.then(()=>aim(true))
document.addEventListener('visibilitychange',()=>aim(true))
quiet.addEventListener('change',()=>{aim(true);if(quiet.matches)document.getAnimations().filter(a=>a.id==='journal').forEach(a=>a.cancel())})