'use strict'
// Editorial search envelopes, not administrative boundaries. Times are planning estimates.
const neighbourhoods = [
 ['法蘭克福','Frankfurt am Main',[
 ['中央站南口 · Gutleut',50.1049,8.6645,'步行 5–12 分到中央站或 Stuttgarter Straße 長途車站。往海德堡免拖箱穿越老城。','臨大路車聲多，夜歸走明亮主街，避免繞進站前巷道。'],
 ['舊城 · Römerberg',50.1115,8.682,'步行 3–10 分到市政廳和鐵橋。經 Hauptwache 搭 S-Bahn 到中央站，含步行約 12–20 分。','景點集中，週末人多，石板路拉箱費力。'],
 ['會展區 · Galluswarte',50.1042,8.644,'搭 S-Bahn 一站到中央站，含步行 10–18 分，再往美因河畔。超市方便，適合自炊。','展會期間房價可能反超市中心，避開鐵軌第一排。']]],
 ['史特拉斯堡','Strasbourg',[
 ['車站東側 · Gare Centrale',48.5845,7.7378,'步行 4–10 分到月台，搭 TER 去科爾馬最省力。電車 A 或 D 到 Étoile Bourse 長巴站一帶約 15–25 分。','站前人流大，選往舊城方向有電梯的內院房。'],
 ['大島 · Kléber',48.5835,7.747,'教堂、小法國區各步行約 6–12 分。Homme de Fer 搭電車至車站約 8–15 分。','餐館密集但房價偏高，留意無電梯和夜間街聲。'],
 ['南岸 · Étoile Bourse',48.5744,7.7546,'步行約 3–10 分到 Place de l’Étoile 巴士站，過橋走到教堂約 15–22 分。','省下接駁開銷，冬夜河邊風大，跨大路需等燈。']]],
 ['盧森堡市','Luxembourg',[
 ['車站北側 · Gare',49.603,6.1316,'步行約 5–12 分到中央站，搭火車往埃特爾布呂克再轉公車去維安登。至 Hamilius 電車約 10–18 分。','夜晚沿 Avenue de la Liberté 走。若票面為 P+R Bouillon，另留公車接駁時間。'],
 ['上城 · Ville Haute',49.6114,6.1301,'步行 5–15 分到憲法廣場與城牆步道，Hamilius 搭電車到中央站約 10–18 分。','省爬坡，房費通常高。避開需從下城扛行李上階梯的地址。'],
 ['南站區 · Bonnevoie',49.5984,6.1379,'搭電車至中央站或步行過天橋約 10–20 分，續搭至上城約 20–30 分。住宅區方便採買。','鐵道兩側步行距離差很多，先核對過街與電梯。']]],
 ['布魯塞爾','Brussels',[
 ['南站西口 · Midi',50.8361,4.332,'步行約 5–12 分到國際月台和 Rue de France 長巴區，適合早班車去布魯日。','站區繁忙，晚到選短而明亮的動線。北站發車須另搭火車，勿混淆。'],
 ['中央站 · Grand-Place',50.8461,4.3548,'步行 4–12 分到大廣場、拱廊與中央站。搭火車到南站或北站約 10–20 分。','一日遊方便，巷弄石板多，廣場旁房價與噪音較高。'],
 ['聖凱瑟琳 · Sainte-Catherine',50.8521,4.3474,'搭地鐵 1、5 到中央站約 10–16 分，步行 12–18 分至大廣場。餐館與採買選擇多。','餐廳街晚間熱鬧，往南站拖箱需多留轉乘時間。']]],
 ['阿姆斯特丹','Amsterdam',[
 ['西站 · Sloterdijk',52.3883,4.8367,'步行 4–12 分到 Piarcoplein 巴士區，火車至 Centraal 車程約 6 分，含候車步行抓 15–25 分。','適合大行李，夜間街道較空，依票面核對站別與出口。'],
 ['中央站西側 · Haarlemmerstraat',52.3801,4.8928,'步行 7–15 分到 Centraal，往風車村搭火車方便。走到水壩廣場約 12–20 分。','運河景觀佳但價格偏高，老宅窄梯與橋面不利拖箱。'],
 ['西區 · Bos en Lommer',52.3778,4.8461,'沿主街搭電車往約旦區，約 20–30 分。超市與空間較大的公寓方便長住。','往中央站抓 30–45 分，早班集合須預留候車時間。']]]
]
const priorities=['交通','景點','CP 值'], inks=['#0756a4','#b23725','#007361']
function stayGuide(){
 if(page!==0)go(0)
 if(!pool().some(p=>p.xy)){country=town=cat=query='';favorite=false;render()}
 mapOn=true
 results()
 document.querySelector('.atlasSwitch')?.click()
 if(!document.querySelector('#staySwitch'))return notice('地圖未能啟動，請重新整理')
 document.querySelector('#staySwitch').click()
 document.querySelector('.stayAtlas').scrollIntoView({block:'start',behavior:'instant'})
}
function attachStays(view){
 const panel=document.createElement('section')
 panel.className='stayAtlas'
 panel.innerHTML='<button class="outline" id="staySwitch" aria-expanded="false">推薦住宿區域 ＋</button><div hidden><select aria-label="住宿城市">'+neighbourhoods.map(([city,en],i)=>'<option value="'+i+'">'+city+' · '+en+'</option>').join('')+'</select><div class="choices"></div><div class="stayInfo" aria-live="polite"></div></div>'
 view.getContainer().before(panel)
 const [toggle,box]=panel.children, [select,choices,info]=box.children
 select.selectedIndex=Math.max(0,countries.indexOf(country||day().list.map(place).find(p=>p.c)?.c))
 let previous,areas=[]
 function clear(){areas.forEach(a=>a.remove());areas=[]}
 function choose(index,zoom=true){
  const [city,en,list]=neighbourhoods[select.selectedIndex]
  const [name,lat,lng,why,trade]=list[index]
  areas.forEach((a,i)=>{
   const on=i===index
   a.setStyle({weight:on?5:2,fillOpacity:on ? .38 : .11,dashArray:on?null:'6 4'})
   choices.children[i].setAttribute('aria-pressed',String(on))
  })
  info.innerHTML='<b>'+name+'</b>　'+link(gm({q:lat+','+lng}),'Google 地圖看中心點')+'<p>'+why+' '+trade+'</p><small>色框為建議範圍，非官方界線。時間為估算，班次與上下車站請查票面。</small>'
  const bounds=zoom?areas[index].getBounds():L.featureGroup(areas).getBounds()
  view.fitBounds(bounds,{padding:[22,22],maxZoom:16,animate:false})
 }
 function draw(){
  clear()
  choices.replaceChildren()
  neighbourhoods[select.selectedIndex][2].forEach(([name,lat,lng],i)=>{
   const b=document.createElement('button')
   b.textContent=priorities[i]+' · '+name.split(' · ')[0]
   b.style.setProperty('--zone',inks[i])
   b.onclick=()=>choose(i)
   choices.append(b)
   const a=L.rectangle([[lat-.0025,lng-.004],[lat+.0025,lng+.004]],{color:inks[i],renderer:renderer}).addTo(view)
   a.bindTooltip(name.split(' · ')[1],{permanent:true,direction:'top',className:'zoneLabel',opacity:1}).on('click',()=>choose(i))
   areas.push(a)
  })
  choose(0,false)
 }
 const renderer=L.svg({padding:.3})
 select.onchange=draw
 toggle.onclick=()=>{
  box.hidden=!box.hidden
  toggle.setAttribute('aria-expanded',String(!box.hidden))
  toggle.textContent='推薦住宿區域 '+(box.hidden?'＋':'－ 關閉')
  if(box.hidden){clear();view.setView(...previous,{animate:false})}
  else{previous=[view.getCenter(),view.getZoom()];draw()}
 }
}

const townsForMaps = {
 '法蘭克福':'Frankfurt am Main','赫希斯特':'Frankfurt am Main','羅滕堡':'Rothenburg ob der Tauber','海德堡':'Heidelberg','奧芬堡':'Offenburg','根根巴赫':'Gengenbach','史特拉斯堡':'Strasbourg','科爾馬':'Colmar','埃吉桑':'Eguisheim','里克威爾':'Riquewihr','凱瑟斯貝格':'Kaysersberg','里博維萊':'Ribeauvillé','奧貝奈':'Obernai','貝爾格海姆':'Bergheim','胡納維爾':'Hunawihr','盧森堡市':'Luxembourg City','維安登':'Vianden','布爾沙伊德':'Bourscheid','埃施敘爾敘爾':'Esch-sur-Sûre','因森博恩':'Insenborn','克萊沃':'Clervaux','穆勒塔爾':'Mullerthal','貝爾多夫':'Berdorf','埃希特納赫':'Echternach','拉羅謝特':'Larochette','博福爾':'Beaufort','安森堡':'Ansembourg','科里希':'Koerich','烏澤爾當':'Useldange','瑞米希':'Remich','申根':'Schengen'
}
const mapCountries=['Germany','France','Luxembourg','Belgium','Netherlands']
function mapTarget(p){
 const raw=String(p?.q||p?.n||'').trim()
 if(!p?.id || !db[p.id])return raw
 const nation=mapCountries[countries.indexOf(p.c)]
 if(/^[-\d.]+,\s*[-\d.]+$/.test(raw)){
  const city=townsForMaps[p.t]
  return city&&p.en&&!p.event ? [p.en.split(' · ').join(' '),city,nation].join(', ') : raw
 }
 const name=raw.replace('Mont des Arts view Brussels','Mont des Arts Brussels').replace('MAS rooftop panorama Antwerp','Museum aan de Stroom Antwerp').replace('Julianabrug Zaandijk windmills view Zaanse Schans','Julianabrug Zaandijk')
 return !nation||name.toLowerCase().includes(nation.toLowerCase())?name:name+', '+nation
}
function chapter(){
 plannerEvents?.abort()
 if(page!==3)planMapMemory=null
 root.dataset.chapter=page
 const bar=root.querySelector('.shortcuts')
 const actions=[...bar.querySelectorAll('button')]
 bar.replaceChildren()
 function moveTools(target,labels){
  const list=actions.filter(btn=>labels.includes(btn.textContent.trim()))
  if(!target||!list.length)return
  const box=document.createElement('div')
  box.className='localActions'
  box.append(...list)
  target.append(box)
 }
 if(!nav.dataset.compact){
  nav.dataset.compact='true'
  tabs.forEach((button,i)=>{
   button.setAttribute('aria-label',pages[i])
   button.innerHTML='<span>'+pages[i]+'</span><b aria-hidden="true">'+['景點','美食','提案','行程','手冊','節慶','工具'][i]+'</b>'
  })
  markTab()
 }
 const guest=!window.__westBootstrap&&!window.__westMember
 if(guest){
  const demo=document.createElement('small')
  demo.className='demoNote'
  demo.textContent='訪客示範 · '+state.days.length+' 天｜日期僅供試排，不會儲存'
  bar.prepend(demo)
 }
 if(!guest)bar.hidden=true
 if(!page){
  const foot=root.querySelector('.herofoot')
  foot.replaceChildren(foot.querySelector('button'))
  foot.insertAdjacentHTML('afterbegin','<button onclick="openAtlas()">Google 地圖 ↗</button>')
  moveTools(root.querySelector('.hero .wrap'),['附近還有什麼','每日驚喜'])
  return
 }
 let head=root.querySelector('.head')
 if(!head){
  head=document.createElement('section')
  head.className='wrap head compact'
  head.innerHTML=page===3?'<small>DAY '+pad(state.day+1)+'　/　'+state.days.length+'</small><h1>'+esc(date(state.day))+'</h1><strong>'+day().list.length+' 站</strong>':'<small>FIELD NOTES</small><h1>出發前的準備</h1>'
  bar.after(head)
 }
 if(page===2){
  root.querySelector('[aria-label="提案國家"]').onchange=function(){country=this.value;render()}
  root.querySelector('[aria-label="提案類型"]').onchange=function(){routeType=this.value;render()}
 }
 if(page===3){
  plannerEvents=new AbortController()
  arrangePlanner()
 }
 if(page===3)moveTools(head,['原始方案與 A/B 比較','住宿區域'])
 if(page===6)moveTools(head,['附近還有什麼','每日驚喜','住宿區域','冬季活動日曆'])
 if(page===1)head.insertAdjacentHTML('beforeend','<button class="main" onclick="openAtlas()">Google 地圖 ↗</button>')
 if(page===1||page===2){
  const food=page===1,spot=publicCatalog[food?3:30]
  const credit=food?link(spot.credit,'小市場 · Eva Kröcher')+'　'+link('https://creativecommons.org/licenses/by-sa/2.5/','CC BY-SA 2.5') : link(spot.credit,'羅滕堡 · Berthold Werner · 公有領域')
  head.insertAdjacentHTML('beforeend','<figure><img src="'+(food?'hall':'rooftops')+'.webp" alt="'+esc(spot.n)+'"><figcaption>'+credit+' · 裁切</figcaption></figure>')
 }
 if(page===5)head.insertAdjacentHTML('beforeend','<button class="main" onclick="calendarDay(state.day)">查看活動日曆 ↗</button>')
 if(page===4){
  const total=state.days.reduce((n,d)=>n+d.list.length,0)
  head.insertAdjacentHTML('beforeend','<strong>'+state.days.length+' 天　/　'+total+' 站</strong>')
  root.querySelectorAll('.trip > details').forEach((item,i)=>{
   const d=state.days[i]
   if(!d||d.list.length)return
   item.querySelectorAll(':scope > p').forEach(p=>{if(!p.textContent.trim()||p.textContent.trim()==='住宿')p.remove()})
   item.querySelector('summary').insertAdjacentHTML('afterend','<div class="firstStop"><small>DAY '+pad(i+1)+'</small><h3>這一天，想從哪裡開始？</h3><p>在景點卡按「加入」，回到手冊就能看到停留時間與路線。</p><div class="actions">'+act('挑選第一站','chooseDay('+i+');go(0)')+act('看一日提案','chooseDay('+i+');go(2)')+'</div></div>')
  })
 }
}

/* One map workspace for the public, member and owner editions. */
function openAtlas(){
 if(!mapOn){mapOn=true;render()}
 if($('.atlasSingle')?.hidden)$('.atlasSwitch').click()
 ;($('.atlasDesk')||$('#results'))?.scrollIntoView({block:'start'})
}
function googlePreview(p,satellite=false){
 const frame=document.createElement('iframe')
 frame.title='Google 地圖 · '+p.n
 frame.loading='lazy'
 frame.referrerPolicy='no-referrer'
 frame.allowFullscreen=true
 frame.src='https://www.google.com/maps?'+new URLSearchParams({q:mapTarget(p),hl:'zh-TW',z:'15',t:satellite?'k':'m',output:'embed'})
 frame.className='gPreview'
 return frame
}
const showOriginalMap=drawMap
drawMap=function(data,plan=false){
 const canvas=$('#map'),note=$('#mapnote')
 markers={}
 canvas.hidden=note.hidden=true
 const full=data
 const positions=plan?day().list.map((x,i)=>x.pause?-1:i).filter(i=>i>=0):[]
 if(plan)data=positions.map(i=>full[i])
 if(!data.length)return
 const desk=document.createElement('section')
 desk.className='atlasDesk'
 canvas.before(desk)
 desk.innerHTML='<div class="atlasTop"><b>Google 地圖</b><button class="atlasSwitch">多點總覽與住宿區域</button></div><div class="atlasSingle"><div class="atlasPicker"><button aria-label="上一站">←</button><select aria-label="地圖地點"></select><button aria-label="下一站">→</button></div><div class="atlasView"></div><div class="atlasLinks"></div></div>'
 const [top,single]=desk.children,[picker,view,links]=single.children,[prev,sel,next]=picker.children,swap=top.lastChild
 swap.hidden=!window.L||!data.some(p=>p.xy)
 data.forEach((p,i)=>sel.add(new Option([pad(plan?positions[i]+1:i+1),p.n,p.t].filter(Boolean).join(' · '),i)))
 let satellite=false,overview=false
 function show(i,explicit=false){
  if(plan)planMapMemory={day:day(),item:day().list[positions[i]],explicit,satellite,overview}
  sel.selectedIndex=i
  prev.disabled=!i
  next.disabled=i===data.length-1
  const p=data[i],target=mapTarget(p)
  if(!explicit&&(plan||!p.id||!Object.hasOwn(db,p.id))){
   view.innerHTML='<button class="main">在 Google 地圖顯示本站</button><small>點選後才會將這一站的位置傳給 Google。</small>'
   view.firstChild.onclick=()=>show(i,true)
  }else view.replaceChildren(googlePreview(p,satellite))
  links.innerHTML='<button class="link">'+(satellite?'一般地圖':'衛星圖')+'</button>'+link(gm(p),'開啟 Google 地圖')+link('https://www.google.com/maps/dir/?api=1&destination='+enc(target),'導航到這裡')+(p.xy?link('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+enc(p.xy.join(',')),'街景'):'')
  links.firstChild.onclick=()=>{satellite=!satellite;show(i,true)}
  if(!plan&&p.id&&db[p.id]){
   const btn=document.createElement('button')
   btn.className='main'
   btn.textContent='詳情與加入行程'
   btn.onclick=()=>detail(p.id)
   links.append(btn)
  }
  if(plan&&i>0)links.insertAdjacentHTML('beforeend',link(directions(data[i-1],p,'walking'),'從上一站步行'))
 }
 prev.onclick=()=>show(sel.selectedIndex-1)
 next.onclick=()=>show(sel.selectedIndex+1)
 sel.onchange=()=>show(sel.selectedIndex)
 swap.onclick=()=>{
  overview=!overview
  if(plan)planMapMemory.overview=overview
  single.hidden=overview
  canvas.hidden=note.hidden=!overview
  top.firstChild.textContent=overview?'多點總覽 · OpenStreetMap':'Google 地圖'
  swap.textContent=overview?'返回 Google 地圖':'多點總覽與住宿區域'
  if(overview&&!map)showOriginalMap(full,plan)
  const stay=root.querySelector('.stayAtlas')
  if(stay){
   stay.hidden=!overview
   const extra=desk.parentElement.querySelector('.dayDetails')
   if(extra&&stay.parentElement!==extra)extra.prepend(stay)
  }
  if(overview)map?.invalidateSize()
 }
 const last=plan&&planMapMemory?.day===day()?planMapMemory:null
 const found=last?positions.findIndex(i=>day().list[i]===last.item):-1
 satellite=found>=0&&last.satellite
 show(Math.max(0,found),found>=0&&last.explicit)
 if(plan&&!swap.hidden&&(last?last.overview:true))swap.onclick()
}
const originalDetail=detail
detail=function(id){
 originalDetail(id)
 const p=db[id],area=pop.querySelector('.pad .actions')
 if(!area||!p)return
 const open=document.createElement('button')
 open.className='outline'
 open.textContent='展開 Google 地圖'
 open.onclick=()=>{
  if(open.preview){open.preview.remove();open.preview=null;open.textContent='展開 Google 地圖'}
  else{open.preview=googlePreview(p);area.after(open.preview);open.textContent='收合地圖';open.preview.scrollIntoView({block:'nearest'})}
 }
 area.querySelector('[onclick^="focusPlace"]')?.remove()
 area.prepend(open)
}

refreshActivitySearch=function(e){
 const pos=e.target.selectionStart
 clearTimeout(typing)
 typing=setTimeout(()=>{
  if(page!==5)return
  render()
  const field=root.querySelector('input[aria-label="搜尋活動"]')
  field?.focus({preventScroll:true})
  field?.setSelectionRange(pos,pos)
 },180)
}

/* Keep the map independent from long day notes and alerts. */
let planMapMemory=null
function arrangePlanner(){
 const right=root.querySelector('.planright'),left=right.previousElementSibling
 const desk=right.querySelector('.atlasDesk'),stats=right.querySelector('.stats')
 if(desk){
  const details=document.createElement('div')
  details.className='dayDetails'
  for(const el of [...right.children])if(el.matches('.trip,.summary,.actions,p:not(#mapnote),button'))details.append(el)
  right.append(stats,details)
  right.classList.add('mapPinned')
  const stay=right.querySelector('.stayAtlas'),note=right.querySelector('#mapnote')
  if(stay)details.prepend(stay)
  if(note)details.prepend(note)
  const measure=()=>{
   right.style.setProperty('--pinTop',Math.ceil(document.querySelector('header').getBoundingClientRect().height+10)+'px')
   const footer=document.querySelector('footer')
   const gap=footer?footer.getBoundingClientRect().top-right.parentElement.getBoundingClientRect().bottom:0
   const reserve=footer?Math.ceil(footer.offsetHeight+Math.max(0,gap)):0
   right.style.setProperty('--endSpace',reserve+'px')
   map?.invalidateSize({pan:false})
  }
  measure()
  if(map){
   const points=day().list.filter(x=>!x.pause).map(x=>place(x).xy).filter(Boolean)
   if(points.length)map.fitBounds(points,{padding:[30,30],maxZoom:15,animate:false})
  }
  window.addEventListener('resize',measure,{signal:plannerEvents.signal})
 }
 const cards=[...left.querySelectorAll('.stop')]
 if(cards.length<2)return
 cards[0].insertAdjacentHTML('beforebegin','<p class="dragHint">拖曳整張卡片調整順序，手機可長按卡片或拖動站號。</p>')
 cards.forEach((card,i)=>bindDayDrag(card,i,cards))
}
let plannerEvents
function bindDayDrag(card,from,cards){
 const handle=card.querySelector('.idx')
 card.classList.add('reorderable')
 handle.title='拖曳調整停靠順序'
 let start,point,ghost,timer,raf,to=from
 const ignore=t=>t.closest('input,textarea,select,a,label,button:not(.stopname)')
 function begin(){
  if(!start||ghost||!card.isConnected)return
  const box=card.getBoundingClientRect()
  ghost=card.cloneNode(true)
  ghost.classList.add('floatingStop')
  ghost.inert=true
  ghost.style.width=box.width+'px'
  ghost.style.left=box.left+'px'
  ghost.style.top=box.top+'px'
  document.body.append(ghost)
  card.classList.add('movingStop')
  document.body.classList.add('movingDay')
  tick()
 }
 function tick(){
  if(!card.isConnected)return finish(false)
  const y=point.y,edge=document.querySelector('header').getBoundingClientRect().bottom
  const delta=y<edge+50?-Math.min(20,(edge+50-y)/3):y>innerHeight-64?Math.min(20,(y-innerHeight+64)/3):0
  if(delta)window.scrollBy({top:delta,behavior:'instant'})
  ghost.style.transform='translateY('+(y-start.y)+'px)'
  locate(y)
  raf=requestAnimationFrame(tick)
 }
 function locate(y){
  let target=from
  cards.forEach((el,i)=>{
   const rect=el.getBoundingClientRect(),mid=rect.top+rect.height/2
   if(i<from&&y<mid)target=Math.min(target,i)
   if(i>from&&y>mid)target=i
  })
  if(to!==target){
   cards[to].classList.remove('dropAbove','dropBelow')
   to=target
   if(to!==from)cards[to].classList.add(to<from?'dropAbove':'dropBelow')
  }
 }
 function cancel(e){if(e.key==='Escape')finish(false)}
 function finish(commit){
  clearTimeout(timer)
  start=null
  document.removeEventListener('keydown',cancel)
  if(!ghost)return
  if(commit)locate(point.y)
  cancelAnimationFrame(raf)
  ghost.remove()
  ghost=null
  document.body.classList.remove('movingDay')
  card.classList.remove('movingStop')
  cards[to].classList.remove('dropAbove','dropBelow')
  const block=e=>{if(e.isTrusted&&e.target.closest?.(".stop")){e.preventDefault();e.stopImmediatePropagation()}}
  document.addEventListener('click',block,{capture:true,once:true})
  setTimeout(()=>document.removeEventListener('click',block,true),240)
  if(commit&&to!==from&&card.isConnected){
   const y=window.scrollY
   reorderDay(from,to)
   window.scrollTo({top:y,behavior:'instant'})
   const moved=root.querySelectorAll('.stop')[to]
   moved?.classList.add('justMoved')
   notice('已移至第 '+(to+1)+' 站，可復原')
  }
  to=from
 }
 function prepare(e){
  start=point={x:e.clientX,y:e.clientY}
  document.addEventListener('keydown',cancel)
 }
 card.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||ignore(e.target))return
  prepare(e)
  const source=e.target
  source.setPointerCapture(e.pointerId)
  const controller=new AbortController(),opt={signal:controller.signal}
  source.addEventListener('pointermove',ev=>{
   if(!start)return
   point={x:ev.clientX,y:ev.clientY}
   if(Math.hypot(point.x-start.x,point.y-start.y)>6)begin()
  },opt)
  for(const name of ['pointerup','pointercancel','lostpointercapture'])source.addEventListener(name,ev=>{
   if(name==='pointerup')point={x:ev.clientX,y:ev.clientY}
   controller.abort()
   finish(name==='pointerup')
  },opt)
 })
 card.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return finish(false)
  if(ignore(e.target))return
  prepare(e.touches[0])
  if(handle.contains(e.target))begin()
  else timer=setTimeout(begin,350)
 },{passive:true})
 card.addEventListener('touchmove',e=>{
  if(!start)return
  const t=e.touches[0]
  point={x:t.clientX,y:t.clientY}
  if(ghost)e.preventDefault()
  else if(Math.hypot(point.x-start.x,point.y-start.y)>8)finish(false)
 },{passive:false})
 card.addEventListener('touchend',()=>finish(true))
 card.addEventListener('touchcancel',()=>finish(false))
 card.addEventListener('contextmenu',e=>{if(ghost)e.preventDefault()})
}

function reorderDay(from,to){
 const list=day().list
 if(from===to||!list[from]||!list[to])return
 checkpoint()
 const before=new Map()
 let prev
 for(const stop of list){
  before.set(stop,prev)
  if(!stop.pause)prev=stop
 }
 list.splice(to,0,list.splice(from,1)[0])
 prev=undefined
 for(const stop of list){
  if(before.get(stop)!==prev)clearRoute(stop)
  if(!stop.pause)prev=stop
 }
 refreshPlan()
}
