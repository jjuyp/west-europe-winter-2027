// A shared view over the current itinerary. No new storage or remote writes.
'use strict'
let lens5=''
const alias5=new Set()
for(const a of all.filter(p=>p.id.startsWith('pub')&&p.event)){
 const primary=all.find(p=>p.id.startsWith('ev_')&&p.n===a.n)
 if(primary){
  alias5.add(a.id)
  for(const k of ['img','credit','sample','event','xy','approx','q'])a[k]=primary[k]
 }
}
const pins5={"m117": {"xy": [51.058035, 3.723475], "source": "https://visit.gent.be/en/eat-drink/t-klokhuys"}, "m118": {"xy": [51.055699, 3.722528], "source": "https://visit.gent.be/en/see-do/oud-huis-himschoot"}, "C01": {"xy": [51.053869, 3.720877], "source": "https://visit.gent.be/en/see-do/st-michaels-bridge-romantic-ghent"}, "C04": {"xy": [51.05458, 3.721831], "source": "https://visit.gent.be/en/see-do/korenmarkt"}, "C05": {"xy": [51.053742, 3.722729], "source": "https://visit.gent.be/en/see-do/st-nicholas-church"}, "C06": {"xy": [51.053546, 3.724884], "source": "https://visit.gent.be/en/see-do/ghent-belfry"}, "C07": {"xy": [51.053101, 3.726484], "source": "https://visit.gent.be/en/see-do/st-bavos-cathedral"}, "C08": {"xy": [51.055518, 3.724648], "source": "https://visit.gent.be/en/see-do/graffiti-alley-ghent"}, "C09": {"xy": [51.056877, 3.72562], "source": "https://visit.gent.be/en/see-do/royal-welcome-vrijdagmarkt"}, "C11": {"xy": [51.056971, 3.72108], "source": "https://visit.gent.be/en/see-do/castle-counts"}, "C10": {"xy": [51.05753, 3.721535], "source": "https://visit.gent.be/en/see-do/patershol-culinary-heart-ghent"}, "K08": {"xy": [51.054279, 3.734434], "source": "https://visit.gent.be/en/see-do/portus-ganda"}, "x9": {"xy": [51.061298, 3.713052], "source": "https://visit.gent.be/en/see-do/rabot"}, "x7": {"xy": [51.05862, 3.71627], "source": "https://visit.gent.be/en/see-do/prinsenhof"}}
for(const [id,{xy,source}] of Object.entries(pins5)){
 if(db[id]?.t==='根特')Object.assign(db[id],{xy,approx:false,link:source})
}

const themes5={
 '河岸與運河':/河岸|水岸|河畔|運河|碼頭|港口|水巷|湖畔|橋/,
 '現代建築':/建築|方塊屋|鏡面|原子球|拱廊市場|摩天|摩登|現代|設計|中央車站/,
 '古城散步':/古城|老城|老街|城牆|半木|石板|城堡|廣場/,
 '輕鬆看雪':/雪|雪橇|滑冰|纜車/,
 '市集購物':/市集|市場|購物|百貨|Outlet/i,
 '溫泉泡湯':/溫泉|浴場|泡湯|水療/,
 '甜點':/蛋糕|甜點|甜麵包|派|巧克力|鬆餅|糖漿|餅乾|冰淇淋/,
 '在地熱食':/腸|湯|燉|焗|排|肉|豬|烤|熱食/,
 '魚與海鮮':/魚|蝦|海鮮|淡菜/
}
function matches5(p){
 if(alias5.has(p.id)&&!favorite)return false
 return !lens5||favorite||themes5[lens5].test([p.g,p.n,p.en,p.d].join(' '))&&!/登山|植物園|動物園|健行|爬山|博物館(?!外觀)/.test(p.n)
}
function sync5(){root.querySelectorAll('.lenses button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===lens5)))}
function folio5(){
 document.body.classList.remove('preparing5')
 document.querySelector('#toast')?.setAttribute('role','status')
 if(page<2){
  const el=document.createElement('div')
  el.className='lenses'
  root.querySelector('.filters').after(el)
  if(!page){
   const filters=root.querySelector('.filters'),tools=filters.querySelector('.tools')
   const toggle=action46('篩選',()=>{
    const open=tools.classList.toggle('expanded5')
    toggle.setAttribute('aria-expanded',String(open))
   },'outline filtering5')
   toggle.setAttribute('aria-expanded','false')
   tools.append(toggle)
   tools.classList.add('search5')
   if(town||cat){tools.classList.add('expanded5');toggle.setAttribute('aria-expanded','true')}
  }
  if(!favorite)for(const key of Object.keys(themes5).slice(...(page?[6,9]:[0,6]))){
   const btn=action46(key,()=>{lens5=lens5===key?'':key;refresh()},'lens')
   el.append(btn)
  }
  sync5()
 }
 if(page===2||page===5){
  const grid=root.querySelector('.grid[data-total]')
  if(grid&&+grid.dataset.total>limit){
   const btn=action46('再看 12 筆　'+limit+' / '+grid.dataset.total,()=>{
    const d=root.querySelector('.proposalDate select')?.value
    const y=scrollY
    limit+=12;render()
    if(d!=null){const s=root.querySelector('.proposalDate select');s.value=d;s.dispatchEvent(new Event('change'))}
    scrollTo({top:y,behavior:'instant'})
    root.querySelector('.grid[data-total]').children[limit-12]?.querySelector('button')?.focus({preventScroll:true})
   },'more outline')
   grid.after(btn)
  }
 }
 if(page===3){
  const note=root.querySelector('.planlayout textarea')?.closest('label')
  if(note){
   const memo=document.createElement('details');memo.className='memo5'
   memo.innerHTML='<summary>交通與備註'+(day().note?' · 已填寫':'')+'</summary>'
   note.before(memo);memo.append(note)
  }
  const left=root.querySelector('.planlayout > div')
  if(left){
   const block=document.createElement('details')
   block.className='edit5'
   block.open=innerWidth>760||!day().list.length
   block.innerHTML='<summary>'+esc(day().title)+' · '+esc(day().start)+' 出發　編輯當日設定</summary>'
   const children=[...left.children]
   left.prepend(block)
   for(const el of children){
    if(el.matches('.actions,.stop,.dragHint,.empty'))break
    block.append(el)
   }
   block.addEventListener('toggle',()=>{if(block.open)map?.invalidateSize()})
  }
  const h=root.querySelector('.head'), rr=rows(day()).filter(r=>!r.x.pause)
  if(rr.length){
   h.append(action46('✧ 順路拾光',detour5,'main'))
   h.append(action46('分段導航',()=>modal('<div class="pad"><h2>今天怎麼走</h2>'+links5(day())+'</div>'),'outline'))
   const a=root.querySelector('.stop')
   if(a&&innerWidth>760)a.before(action46('✧ 找一站順路停留',detour5,'detourLink'))
   root.querySelectorAll('.stop').forEach((card,i)=>{
    const p=place(day().list[i])
    if(!p.xy||!p.id||!db[p.id])return
    const b=action46('',()=>{
     const marker=markers[p.id],canvas=root.querySelector('#map')
     if(marker&&map&&!canvas.hidden){
      map.setView(p.xy,16,{animate:false});marker.openPopup()
      canvas.scrollIntoView({block:'center',behavior:'instant'})
     }else{
      const s=root.querySelector('.atlasPicker select')
      if(s){s.selectedIndex=rr.findIndex(r=>r.i===i);s.onchange();s.scrollIntoView({block:'center'})}
     }
    },'locate5')
    b.setAttribute('aria-label','在地圖定位'+p.n)
    b.innerHTML=icon('map',18)
    card.querySelector('.controls')?.append(b)
   })
  }else h.append(action46('從一日提案開始',()=>go(2),'main'))
 }
 if(page===6){
  const area=root.querySelector('.trip.content')
  if(area){
   area.insertAdjacentHTML('afterbegin','<div class="toolTitle"><span>旅途備忘</span><strong>'+esc(tabsTrip[desk])+'</strong><small>'+esc(date(state.day))+' · '+day().list.length+' 站</small></div>')
   if(desk===1)transport5(area)
   if(desk===0&&day().list.length)area.querySelector('.stats')?.after(action46('✧ 順路拾光',detour5,'main'))
  }
 }
 if(page===5){
  root.querySelector('.head').insertAdjacentHTML('beforeend','<a class="credit5" target="_blank" rel="noopener noreferrer" href="'+esc(db.ev_be_gent?.credit||'https://visit.gent.be/')+'">根特花市 · 圖片來源 ↗</a>')
 }
 if(page===4)root.querySelectorAll('details > section').forEach(s=>{
  const name=s.querySelector('b')?.textContent
  const p=name&&all.find(p=>name.endsWith('　'+p.n))
  if(p?.img)s.insertAdjacentHTML('afterbegin','<img class="stamp5" loading="lazy" alt="" src="'+esc(p.img)+'">')
 })
}
document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG'||!img.closest('.photo,.nearChoices,.stamp5,.detour5,.surprisePhoto'))return
 const s=document.createElement('small');s.textContent='照片暫時無法顯示';s.className='imageFail';img.replaceWith(s)
},true)
function links5(d){
 const r=rows(d).filter(x=>!x.x.pause)
 if(!r.length)return ''
 let result='<p>逐段開啟 Google 地圖，依站序銜接。班次與路況請在出發前確認。</p>'
 for(let i=0;i<r.length;){
  const a=r[i]
  if(!r[i+1]){if(!i)result+=link(gm(a.p),a.p.n);break}
  const m=r[i+1].mode
  let j=i+1
  function url(k){
   let u=directions(a.p,r[k].p,{walk:'walking',transit:'transit',car:'driving'}[m])
   if(k>i+1)u+='&waypoints='+enc(r.slice(i+1,k).map(x=>mapTarget(x.p)).join('|'))
   return u
  }
  while(m!=='transit'&&j-i<4&&r[j+1]?.mode===m&&url(j+1).length<1950)j++
  result+='<p>'+link(url(j),modes[m]+' · '+r.slice(i,j+1).map(x=>(x.i+1)+' '+x.p.n).join(' → '))+'</p>'
  i=j
 }
 return result
}
const methods5=['直達巴士','火車','短租自駕']
function travel5(d){
 const c=d.settings||{},i=c.travel5
 if(!Number.isInteger(i)||!methods5[i])return null
 const cost=Number.isFinite(c['fare'+i])?c['fare'+i]*(i===2?1:state.people||3):null
 const changes=c['changes'+i],gap=c['gap'+i]
 const issue=i===2?'':changes==null?'轉乘待查':changes>1||(i===0&&changes>0)?'不符轉乘偏好':changes===1&&!(gap>=20)?'轉乘不足 20 分或未填':''
 const pts=d.list.filter(x=>!x.pause).map(place)
 const from=c.from||pts[0]?.n,to=c.to||pts.at(-1)?.n
 const outdated=c.bound5&&c.bound5!==JSON.stringify([from,to])
 return {cost:outdated?null:cost,line:[methods5[i],(from||'起點待填')+' → '+(to||'迄點待填'),outdated?'地點已變，請重新確認':[
  c['mins'+i]!=null?c['mins'+i]+' 分':'時間待查',cost==null?'票價待查':money(cost),i!==2&&changes!=null?'轉乘 '+changes+' 次'+(changes&&gap!=null?' · '+gap+' 分':''):'',issue].filter(Boolean).join(' · '),c.bags].filter(Boolean).join(' ｜ ')}
}
function travelLine5(d){return travel5(d)?.line||''}
function travelNotes5(d,i){return (travelLine5(d)?'<p><b>自填交通估價</b> '+esc(travelLine5(d))+'</p>':'')+'<details><summary>分段導航</summary>'+links5(d)+'</details>'}
function budget5(){
 const legs=state.days.map(travel5).filter(Boolean),total=legs.reduce((n,l)=>n+(l.cost||0),0)
 return '<section><h3>交通估價　'+money(total)+'</h3><p>'+legs.length+' 段已選 · '+legs.filter(l=>l.cost==null).length+' 段票價待確認。與實付帳本分開，避免重複加總。</p>'+state.days.map((d,i)=>travelLine5(d)?'<p>'+date(i)+' · '+esc(travelLine5(d))+'</p>':'').join('')+'</section>'
}
function transport5(area){
 const c=config(),box=area.querySelector('.transit46')
 if(!box)return
 const div=document.createElement('section')
 div.className='fare5'
 div.innerHTML='<h3>主要交通</h3><p>先套用起訖，再選交通並填寫下方估價。同步至預算與手冊，不改動站間時間。</p><select aria-label="列入預算的交通">'+options([['','不列入預算'],...methods5.map((m,i)=>[i,m])],c.travel5??'')+'</select><p>'+esc(travelLine5(day()))+'</p>'+field('行李與寄放備註','bags')+'<button class="link">重新確認目前起訖</button>'
 box.after(div)
 const sel=div.querySelector('select')
 sel.onchange=div.querySelector('button').onclick=()=>{
  checkpoint()
  if(sel.value===''){delete c.travel5;delete c.bound5}
  else{
   const pts=day().list.filter(x=>!x.pause).map(place)
   c.travel5=+sel.value;c.bound5=JSON.stringify([c.from||pts[0]?.n,c.to||pts.at(-1)?.n])
  }
  refreshPlan()
 }
}
// Evaluate candidates against the actual timetable rather than the closest pin alone.
function ideas5(budget,style){
 const d=day(),before=rows(d),end=before.at(-1)?.time,answers=[]
 const closed=r=>{
  const match=hours(r.p,d.settings||{}).match(/^(\d\d:\d\d)-(\d\d:\d\d)$/)
  return match&&(r.time-r.x.m<num(match[1])||r.time>num(match[2]))
 }
 const occupied=new Set(d.list.map(x=>x.id))
 for(const p of all){
  if(!p.xy||occupied.has(p.id)||p.archive||alias5.has(p.id)||p.g==='交通'||!p.m||p.m>budget||!eventAvailable(p,state.day)||/博物館|植物園|動物園|登山|健行|山頂|爬山/.test(p.n))continue
  if(style==='收藏'&&!state.fav.includes(p.id)||themes5[style]&&!themes5[style].test(p.n+p.g+p.d))continue
  let best
  for(let j=1;j<=d.list.length;j++){
   const a=before[j-1],b=before[j]
   if(a.x.pause||!a.p.xy||b&&(b.x.pause||!b.p.xy||b.x.leg!=null||b.mode!=='walk'||b.x.routed!=null))continue
   const first=dist(a.p,p),second=b?dist(p,b.p):0
   if(Math.max(first,second)>1.35||first<.01||b&&second<.01)continue
   const list=d.list.slice()
   list.splice(j,0,{id:p.id,m:p.m,mode:'walk'})
   if(b)list[j+1]={...b.x,mode:'walk'}
   const rr=rows({...d,list}),finish=rr.at(-1).time,extra=finish-end
   if(extra>budget||extra<0||finish>num(d.settings?.end||'18:00')||closed(rr[j])||rr.slice(j+1).some((r,k)=>!closed(before[j+k])&&closed(r)))continue
   const delta=first+second-(b?dist(a.p,b.p):0)
   const score=extra-p.m+delta*8-(state.fav.includes(p.id)?20:0)+(p.approx?4:0)+(p.event?.tentative?8:0)
   if(!best||best.score>score)best={p,j,a,b,score,delta,extra,finish,end,list,visit:rr[j]}
  }
  if(best)answers.push(best)
 }
 return answers.sort((x,y)=>x.score-y.score)
}
function detour5(){
 const d=day()
 modal('<div class="pad detour5"><small>THE SCENIC DETOUR　/　'+date(state.day)+'</small><h2>順路拾光</h2><p>在兩站之間或行程末尾找一站，保留已設定時間的路段。今天還有 '+hm(Math.max(0,freeTime(state.day)))+'。</p><div class="nearFilters"><label>最多多花<select>'+options([20,30,45,60,90,120].map(n=>[n,n+' 分鐘']),45)+'</select></label><label>想看什麼<select>'+options(['隨喜','收藏',...Object.keys(themes5).slice(0,5)].map(k=>[k,k]))+'</select></label></div><div aria-live="polite" class="preview5"></div></div>')
 const [time,kind]=pop.querySelectorAll('select'),box=pop.querySelector('.preview5')
 function update(){
  const rev=JSON.stringify(d),candidates=ideas5(+time.value,kind.value)
  function draw(i){
   const x=candidates[i]
   if(!x){box.innerHTML='<p>這個條件沒有合適的步行插站。試著放寬時間或改選「隨喜」。每段直線上限 1.35 km，需有座標與足夠的當日餘裕。</p>';return}
   const {p,a,b,extra,delta,finish,end,visit,list}=x
   box.innerHTML='<div class="detourMetrics5"><b>多用 '+extra+' 分</b><span>結束 '+clock(end)+' → '+clock(finish)+'</span></div><figure><img alt="'+esc(p.sample||p.n)+'" src="'+esc(p.img)+'"><figcaption>'+esc(p.t)+' · '+(i+1)+' / '+candidates.length+'</figcaption></figure><h3>'+esc(p.n)+'</h3><p>'+esc(p.d.split('。')[0])+'。</p><div class="path5">'+esc(a.p.n)+'<strong>＋ '+visit.start+' – '+visit.end+'　'+esc(p.n)+'</strong>'+esc(b?.p.n||'當天最後一站')+'</div><p>多用 '+extra+' 分（含停留 '+p.m+' 分） · 直線多約 '+km(Math.max(0,delta))+'<br>結束 '+clock(end)+' → <b>'+clock(finish)+'</b></p><small>依直線換算步行，未含等候。'+(p.approx?'定位概略。':'')+esc(p.event?.when||'開放時間請另核對。')+'</small><div class="actions">'+link(directions(a.p,p,'walking'),'查去程')+(b?link(directions(p,b.p,'walking'),'查下一段'):'')+'</div>'
   const row=document.createElement('div');row.className='actions'
   row.append(action46('插入第 '+(x.j+1)+' 站',()=>{
    if(day()!==d||rev!==JSON.stringify(d))return notice('行程已變動，請重新開啟')
    if(!allowEvent(p,state.day))return
    checkpoint();d.list=list;pop.close();refreshPlan()
    root.querySelectorAll('.stop')[x.j]?.scrollIntoView({block:'center'})
    notice('已加入 '+p.n+'，可復原')
   },'main'))
   if(candidates.length>1)row.append(action46('換一站 →',()=>draw((i+1)%candidates.length)))
   box.append(row)
  }
  draw(0)
 }
 time.onchange=kind.onchange=update;update()
}
