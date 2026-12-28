function shortcuts(){return '<div class="wrap shortcuts">'+[['住宿區域','stayGuide()'],['景點探索','go(0)'],['附近還有什麼','openNear()'],['市集與節慶','go(5)'],['冬季活動日曆','calendarDay(state.day)'],['每日驚喜','daily()'],...(window.__westMember?[['原始方案與 A/B 比較','compareDay()']]:[]),['旅行手冊','go(4)']].map(([s,f])=>act(s,f)).join('')+'</div>'}
function roots(i=state.day){return state.days[i].list.map(place).filter(p=>p.xy&&p.id)}
function openNear(){let p=roots()[0]||state.fav.map(id=>db[id]).find(p=>p.xy);if(p)nearPanel(p.id);else notice('請從景點詳情選擇附近探索，或先加入有座標的景點')}
const services=['藥局','公共廁所','行李寄放','超市']
let lookups=new Map(),found=[]
async function lookup(id,k){
 let p=db[id],box=$('#localPlaces'),key=id+'-'+k
 if(!p.xy)return
 box.innerHTML='查詢 1.5 公里內的'+services[k]+'…'
 try{
 if(!lookups.has(key)||Date.now()-lookups.get(key).at>300000){
 let tag=['[amenity=pharmacy]','[amenity=toilets]','[amenity~"^(luggage_locker|left_luggage)$"]','[shop=supermarket]'][k]
 let q='[out:json][timeout:12];nwr'+tag+'(around:1500,'+p.xy.join(',')+');out center 80;'
 let data=await remoteJSON('https://overpass-api.de/api/interpreter?data='+enc(q)),checked=travelLabel(data)
 lookups.set(key,{at:Date.now(),checked,items:data.elements.map(x=>({xy:[(x.center||x).lat,(x.center||x).lon],n:x.tags.name||services[k],fee:x.tags.fee})).filter(x=>x.xy.every(Number.isFinite)).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,8)})
 }
 if(box!==$('#localPlaces')||box.dataset.key!==key)return
 found=lookups.get(key).items;box.dataset.checked=lookups.get(key).checked
 box.innerHTML='<p>'+esc(box.dataset.checked||'本次查詢快取')+'</p>'+(found.length?found.map((x,i)=>`<div class="near"><div><b>${esc(x.n)}</b> · ${km(dist(p,x))} 直線 ${x.fee==='yes'?'需付費':''}<br>${link(gm({q:x.xy.join(',')}),'地圖')}　${link(directions(p,{q:x.xy.join(',')},'walking'),'步行')}</div>${act('加入 '+date(state.day),'addFacility('+i+')')}</div>`).join(''):'附近未查到資料，請用上方 Google 地圖確認。')
 }catch{if(box.dataset.key===key)box.textContent='地圖資料暫時無法載入，請用上方 Google 地圖查詢。'}
}
function addFacility(i){
 let x=found[i];if(!x)return
 checkpoint();day().list.push({id:'manual',label:x.n,point:x.xy,m:15,mode:'auto'});pop.close();refreshPlan();notice('已加入 '+date(state.day))
}
function nearPanel(id,m=30,category=''){
 let p=db[id],anchors=[...new Set([id,...roots().map(x=>x.id)])]
 let list=sites.concat(foods).filter(x=>x.id!==id&&x.xy&&p.xy&&dist(p,x)*17<=m&&eventAvailable(x,state.day)&&!x.archive&&(!category||(category==='活動'?x.event:category==='美食'?x.g==='餐飲':category==='景點'?!x.event&&x.g!=='餐飲':x.g===category))).sort((a,b)=>dist(p,a)-dist(p,b))
 modal(`<div class="pad trip"><h2>附近還有什麼</h2><select aria-label="中心點" onchange="nearPanel(this.value,${m})">${options(anchors.map(a=>[a,db[a].n]),id)}</select>
 <section><h3>生活機能</h3><p>Google 地圖搜尋</p>${around(p.xy?.join(',')||p.q)}${lockerInfo(p)}
 ${p.xy?`<p>點選下方類別，將景點座標送至 OpenStreetMap 的 Overpass 服務查詢。營業與寄物空位請另確認。</p><div class="actions">${services.map((s,k)=>act(s,`document.getElementById('localPlaces').dataset.key='${id}-${k}';lookup('${id}',${k})`)).join('')}</div><div id="localPlaces"></div>${link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}`:'此地點缺少座標，請用地名查詢。'}</section>
 <h3>步行範圍 · ${list.length} 處</h3><p>直線每公里估 17 分，過橋或繞路請查步行路線。</p><div class="actions">${[15,30,60].map(v=>act((v===m?'✓ ':'')+v+' 分',`nearPanel('${id}',${v},'${category}')`)).join('')}<select aria-label="附近類別" onchange="nearPanel('${id}',${m},this.value)">${options(['','景點','活動','美食','自然','在地','水岸','購物'].map(t=>[t,t||'全部']),category)}</select></div>
 ${list.map(x=>`<div class="near"><button onclick="detail('${x.id}')">${esc(x.n)} · ${esc(x.event?.type||x.g)}</button>${km(dist(p,x))} ${link(directions(p,x,'walking'),'步行')}${act("查步行分鐘",`walkPair('${p.id}','${x.id}',this)`)}</div>`).join('')||'請試其他範圍或類別。'}</div>`)
}
function calendarDay(i){state.day=+i;eventDate=String(i);save();go(5)}
function winter(){
 let days=state.days.map((d,i)=>{let a=activityItems.filter(p=>matchesScope(p,i)&&eventAvailable(p,i)&&(!country||p.c===country)&&(!cat||p.event.type===cat)&&(!favorite||state.fav.includes(p.id))&&(!query||fold([p.n,p.en,p.t,p.c,p.d,p.event.when].join(' ')).includes(fold(query.trim()))));let special=a.filter(p=>p.event.dates)
 return `<button aria-pressed="${eventDate===String(i)}" onclick="eventDate='${i}';chooseDay(${i})"><b>${date(i)}</b><span>${a.length} 項</span>${special.length?'<strong>限定 '+special.length+'</strong>':''}</button>`})
 return `<h2>冬季活動日曆</h2><p>各日統計含待確認項目，限定為指定日期活動。點日期同步切換加入日。</p><div class="winter">${days.join('')}</div>`
}
function planSource(i,n){
 const d=state.days[i]
 if(n==='原始')return state.original?.[i]||null
 if(n==='目前'){
  const {variants,...settings}=d.settings||{}
  return {...d,settings}
 }
 return d.settings?.variants?.[n]
}
function planTitle(n){return n==='原始'?'原始方案':n==='目前'?'目前行程':'方案 '+n}
function copyPlan(src,dest,all=false){if(!window.__westMember)return memberEntry();
 if(!['A','B'].includes(dest)||src===dest||!['目前','原始','A','B'].includes(src))return
 const idx=(all?state.days.map((_,i)=>i):[state.day]).filter(i=>planSource(i,src))
 if(!idx.length)return notice('來源方案尚未儲存')
 const count=idx.filter(i=>planSource(i,dest)).length
 if((all||count)&&!confirm(`將${planTitle(src)}複製到方案 ${dest}（${all?'全程 '+idx.length+' 天':date(state.day)}）。${count?'將覆蓋 '+count+' 天的既有方案 '+dest+'。':''}${all&&idx.length<state.days.length?'來源空白的日期保持不變。':''}確定複製？`))return
 checkpoint()
 for(const i of idx){
  const copy=structuredClone(planSource(i,src))
  const settings=state.days[i].settings??={}
  const bank=settings.variants??={}
  bank[dest]=copy
 }
 refreshPlan()
 compareDay(saveFail?'未能寫入本機，請匯出 JSON 備份。':`已將${planTitle(src)}複製到方案 ${dest} · ${idx.length} 天。目前行程未變更。`)
}
function usePlan(n){if(!window.__westMember)return memberEntry();
 if(!planSource(state.day,n))return
 if(!confirm('將'+date(state.day)+'的目前行程換成'+planTitle(n)+'？目前內容將存為「切換前」，可從旅行工具還原。'))return
 pop.close();variant(n,true);go(3)
}
function compareDay(msg=''){if(!window.__westMember)return memberEntry();
 const card=n=>{
  const d=planSource(state.day,n),r=d?rows(d):[],original=n==='原始'
  const copies=['A','B'].filter(t=>t!==n).map(t=>act('複製到 '+t,`copyPlan('${n}','${t}')`)).join('')
  return `<section><h3>${planTitle(n)}</h3><small>${original?'固定保留 · 由會員設定':d?'已儲存 · 可套用後編輯':'尚未儲存'}</small>
  <div class="actions">${!original?act('存入目前行程',`copyPlan('目前','${n}')`):''}${d?copies+act('套用'+planTitle(n),`usePlan('${n}')`):''}</div>
  ${d?`<h4>${esc(d.title)}</h4><p>${d.start}–${r.at(-1)?.end||d.start} · ${r.length} 站</p>
  ${r.map(x=>`<div class="routeStep">${x.a&&!x.x.pause?`<small>↓ ${({walk:'步行',car:'自駕',transit:'大眾運輸'})[x.mode]} 約 ${x.leg} 分鐘　${link(x.url,'路線')}</small>`:''}<b>${x.start}–${x.end}　${esc(x.p.n)}</b></div>`).join('')||'<p>當日沒有排定景點</p>'}
  ${variantInfo(d)}${audit(r,d)}`:`<p>從原始方案複製，或將目前編輯中的行程存入這裡。</p>${act('複製原始方案到 '+n,`copyPlan('原始','${n}')`)}`}</section>`
 }
 modal(`<div class="pad trip planCompare"><h2>原始方案與 A/B 比較</h2>
 <label>比較日期 <select onchange="chooseDay(+this.value);compareDay()">${dateOptions()}</select></label>
 <p>下方按鈕只變更選定日期。套用後可到「我的行程」修改，再按「存入目前行程」更新 A 或 B。</p>
 <details><summary>複製整趟行程（${state.days.length} 天）</summary><div class="actions">${['原始','目前','A','B'].flatMap(n=>['A','B'].filter(t=>t!==n).map(t=>act(planTitle(n)+' → '+t,`copyPlan('${n}','${t}',true)`))).join('')}</div><p>只複製來源有儲存的日期，保留其他日期。</p></details>
 ${msg?`<p role="status">${esc(msg)} ${act('復原本次複製','undo();compareDay()')}</p>`:''}
 <div class="compare">${['原始','A','B'].map(card).join('')}</div>${act('回到行程編輯','go(3)')}</div>`)
}

function daily(i=state.day,j=0){
 state.day=+i;save();render()
 let a=roots(),pool=sites.filter(p=>p.xy&&!p.archive&&!state.days.some(d=>d.list.some(x=>x.id===p.id))&&eventAvailable(p,i)&&!['交通','餐飲'].includes(p.g)&&a.some(x=>dist(p,x)<20)).map(p=>({p,d:Math.min(...a.map(x=>dist(x,p)))})).sort((x,y)=>x.d-y.d)
 let top=pool.filter(x=>['自然','在地','水岸','觀景'].includes(x.p.g)||x.p.event)
 if(top.length)pool=top
 pool=rankSurprises(pool,i);let item=pool[j%pool.length],p=item?.p
 modal(`<div class="pad trip"><h2>每日驚喜</h2><select aria-label="驚喜日期" onchange="daily(+this.value)">${dateOptions()}</select>${p?`<section><h3>${esc(p.n)}</h3><p>${esc(p.t)} · 距當天最近一站直線 ${km(item.d)} · ${hm(p.m)}</p>${p.img?'<img style="width:100%;max-height:230px;object-fit:cover" src="'+p.img+'" alt="">':''}<p>${esc(p.d)}</p>${eventBadge(p)}${fitNote(p)}<div class="actions">${act('換一個',`daily(${i},${j+1})`)}${act('看詳情',`detail('${p.id}')`)}${act('加入當天',`pop.close();go(3);quick('${p.id}')`)}</div></section>`:'<p>當天缺少有座標的景點或 20 公里內沒有合適選項。</p>'}</div>`)
}

function dayNotes(d,i){
 let c=d.settings||{},docs=trip().docs.filter(x=>x.i===i),p=d.list.map(place).find(x=>x.xy),q=c.hotel||d.night
 return `<p>${esc(c.hotel||'')}　${esc(c.bags||'')}</p>${docs.map(x=>'<p>預訂　'+esc(x.name+' · '+x.stage+' '+(x.due||''))+'</p>').join('')}${p||q?'<p>周邊查詢　'+around(c.hotel||p?.xy.join(',')||q)+'</p>':''}`
}
function handbook(){
 root.innerHTML=heading('TRAVEL JOURNAL','旅行手冊','依目前選定的每日行程整理。手冊包含路線示意與每日安排。會員可匯出及保存。')+`<div class="wrap content trip"><div class="actions">${window.__westMember?act('匯出照片、PDF 或備份','exportsBox()'):act('加入會員以保存','memberEntry()')}</div>${state.days.map((d,i)=>`<details ${i===state.day?'open':''}><summary>${date(i)}　${esc(d.title)} · ${d.list.length} 站</summary><p>住宿　${esc(d.night)}</p><p>${esc(d.note)}</p>${dayNotes(d,i)}${manualExtra(d,i)}${rows(d).map(r=>`<section><b>${r.start}–${r.end}　${esc(r.p.n)}</b> ${link(gm(r.p),'定位')} ${link(r.url,'前段路線')}<p>${esc(r.p.d)}</p>${eventBadge(r.p,i)}${r.p.xy&&db[r.p.id]?act('附近探索',`state.day=${i};save();nearPanel('${r.p.id}')`):''}</section>`).join('')}${act('編輯當天',`state.day=${i};save();go(3)`)}</details>`).join('')}</div>`
}
