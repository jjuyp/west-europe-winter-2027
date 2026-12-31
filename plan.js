function clearRoute(x){delete x.leg;delete x.routed;delete x.routeChecked}
const modes={auto:'自動',walk:'步行',transit:'大眾運輸',car:'自駕'}
function dist(a,b){if(!a?.xy||!b?.xy)return null;let [x,y]=a.xy,[z,w]=b.xy;return 111.195*Math.hypot(x-z,(y-w)*Math.cos((x+z)*Math.PI/360))}
function km(v){return v==null?'無座標':(v<1?Math.round(v*100)*10+' m':v.toFixed(1)+' km')}
function rows(d){
 let time=num(d.start),prev
 return d.list.map((x,i)=>{
 if(x.transport){const r=transportRow(x,i,time,d,prev);time=r.time;prev=r.p;return r}
 let p=place(x),a=prev,v=dist(a,p),mode=x.mode==='auto'?((v!=null?v<1.6:!!a&&p.t===a.t)?'walk':'transit'):x.mode
 const detour=(p.id==='x0'&&a?.id==='d18'||p.id==='d18'&&a?.id==='x0');if(detour&&x.mode==='auto')mode='transit'
 let road=a?.orig&&p.orig?roads[a.orig+'|'+p.orig+'|'+mode]:null
 let estim=road?.minutes??(v==null?(a?.t===p.t?15:45):mode==='walk'?Math.max(3,Math.ceil(v*17)):mode==='car'?Math.ceil(10+v*1.35):Math.ceil(20+v*(v<20?2.6:1.15)))
 if(detour&&mode==='transit')estim=55
 let leg=x.pause||!a?0:i?(x.leg??(sameEndpoint(a,p)?0:estim)):0;time+=leg;let start=clock(time);time+=x.m;if(!x.pause)prev=p
 return {p,x,i,a,start,end:clock(time),time,mode,leg,road,desc:i&&a&&!x.pause?(x.routed!=null?'OSM 步行 '+km(x.routed)+(x.routeChecked?' · '+x.routeChecked:''):x.leg!=null?'手動':detour?'冬季陸路暫估':road?'路線估算':v==null?'暫估，請改時間':'直線換算')+' · '+(x.routed!=null?'依道路估算':road?km(road.distance):v==null?'待查距離':km(v)+' 直線'):'',url:i&&a&&!x.pause?directions(a,p,{car:'driving',walk:'walking',transit:'transit'}[mode]):''}
 })
}
function drawMap(data,plan=false){
 let pins=data.filter(x=>x.xy),note=$('#mapnote')
 note.textContent=`${pins.length} 個圖釘，${data.length-pins.length} 處僅提供地名導航。概略點請核對入口。${plan?'虛線為順序示意。':''}`
 if(!window.L||!pins.length){$('#map').hidden=true;return}
 markers={};map=L.map('map',{scrollWheelZoom:false,preferCanvas:true}).fitBounds(pins.map(x=>x.xy),{padding:[30,30],maxZoom:15})
 const view=map
 attachStays(view)
 let tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(view)
 tiles.once('tileerror',()=>{if(map!==view)return;view.removeLayer(tiles);let alt=L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap © CARTO'}).addTo(view);alt.once('tileerror',()=>{note.textContent='底圖未能載入，目前僅顯示相對位置。點選地點後可開 Google 地圖。'})})
 if(plan)rows(day()).forEach(r=>{if(r.a?.xy&&r.p.xy)L.polyline(r.road?.geom?.map(([x,y])=>[y,x])||[r.a.xy,r.p.xy],{color:'#c15432',weight:3,dashArray:r.road?null:'6 6'}).addTo(view)})
 data.forEach((p,i)=>{if(!p.xy)return;let idx=day().list.findIndex(x=>x.id===p.id),important=plan||idx!==-1
 let marker=important?L.marker(p.xy,{icon:L.divIcon({className:'pin',html:String(plan?i+1:idx+1),iconSize:[26,26]})}):L.circleMarker(p.xy,{radius:7,weight:2,color:'#fff',fillColor:['#10534b','#b05631','#704b84','#936125','#23598e'][countries.indexOf(p.c)],fillOpacity:1})
 if(!p.id){marker.addTo(view).bindTooltip(esc(p.n)).bindPopup(esc(p.n)+"<br>"+link(gm(p),"Google 地圖"));return}
 markers[p.id]=marker.addTo(view).bindTooltip(esc(p.n)).bindPopup(`<b>${esc(p.n)}</b><br>${esc(p.t)} · ${p.m} 分<br><button class="link" onclick="detail('${p.id}')">查看介紹</button> ${plus(p.id)}`)
 })
}
function refreshPlan(){save();render()}
function removeAt(i){checkpoint();day().list.splice(i,1);if(day().list[i])clearRoute(day().list[i]);refreshPlan();notice('已移除，可復原')}
function move(i,n){let l=day().list;if(i+n<0||i+n>=l.length)return;checkpoint();l.splice(i+n,0,l.splice(i,1)[0]);for(let j=Math.min(i,i+n);j<=Math.max(i,i+n)+1;j++)if(l[j])clearRoute(l[j]);refreshPlan()}
function transfer(i){modal(`<div class="pad"><small>移動到其他日期</small><h2>${esc(place(day().list[i]).n)}</h2><select id="dest">${dateOptions()}</select><button class="main wide" onclick="relocate(${i})">移至當日最後一站</button></div>`)}
function relocate(i){let dest=+$('#dest').value;if(!allowEvent(place(day().list[i]),dest))return;checkpoint();let l=day().list,[x]=l.splice(i,1);if(l[i])clearRoute(l[i]);clearRoute(x);state.days[dest].list.push(x);pop.close();refreshPlan();notice('已移至 '+date(dest))}
function custom(){modal(`<div class="pad"><h2>新增自訂行程</h2><label>名稱或完整地址<input maxlength="150" id="label" placeholder="例如 飯店寄放行李"></label><label>停留分鐘<input type="number" id="mins" min="0" max="1440" value="30"></label><button class="main wide" onclick="customSave()">加入 ${date(state.day)}</button></div>`)}
const minutes=v=>Math.min(1440,Math.max(0,Math.round(Number(v)||0)))
function customSave(){let label=$('#label').value.trim();if(!label)return;checkpoint();day().list.push({label,id:'manual',m:minutes($('#mins').value),mode:'auto'});pop.close();refreshPlan()}
function edit(i,k,v){checkpoint();let x=day().list[i];if(k==='mode'||k==='leg'){delete x.routed;delete x.routeChecked}if(k==='mode'){x.mode=v;clearRoute(x)}else if(k==='leg'&&v==='')clearRoute(x);else x[k]=minutes(v);refreshPlan()}
function sortDay(){
 let l=day().list;if(l.some(x=>x.transport))return notice('含指定交通，請用拖曳或上下箭頭排序，以免打亂車程');if(l.length<3)return notice('至少需要三站')
 if(l.some(x=>!place(x).xy))return notice('有地點僅有地址，請改用上下箭頭調整')
 checkpoint();let arr=l.slice(1),res=[l[0]]
 while(arr.length){let u=place(res.at(-1));arr.sort((a,b)=>dist(u,place(a))-dist(u,place(b)));res.push(arr.shift())}
 res.forEach(x=>clearRoute(x));day().list=res;refreshPlan();notice('依直線距離依序找最近的下一站，已重估交通')
}
function planner(){
 let d=day(),rr=rows(d),tot=rr.reduce((s,r)=>s+r.x.m+r.leg,0)
 root.innerHTML=`<div class="wrap content"><div class="section row"><h2>我的行程</h2><span id="cloudPlanStatus">${typeof cloudTrip!=='undefined'&&cloudTrip?esc(cloudMsg):saveFail?'無法自動保存，請匯出備份':'自動儲存於本機'}</span><button class="link" onclick="exportsBox()">匯出與備份 ↓</button></div>
 <div class="days">${state.days.map((x,i)=>`<button onclick="chooseDay(${i})" class="${i===state.day?'chosen':''}"><small>D${pad(i+1)}</small>${date(i).split(' ')[0]}</button>`).join('')}</div>
 <div class="actions"><button class="outline" onclick="compareDay()">比較或複製原始方案、A、B</button></div><div class="planlayout"><div><div class="row section"><small>DAY ${pad(state.day+1)}　／　${date(state.day)}</small><button class="link" onclick="restore()">還原原始方案</button></div>
 <input class="titleinput" value="${esc(d.title)}" maxlength="100" aria-label="當天標題" onchange="day().title=this.value;save()">
 <div class="pair"><label>當天開始／出發<input type="time" value="${d.start}" onchange="if(this.value){day().start=this.value;refreshPlan()}"></label><label>今晚住哪裡<input value="${esc(d.night)}" onchange="day().night=this.value;save()"></label></div>
 <label>交通與備註<textarea onchange="day().note=this.value;save()">${esc(d.note)}</textarea></label>
 <div class="actions"><button class="main" onclick="jumpDesk(0)">檢查與備案</button><button class="outline" onclick="go(0)">＋ 景點</button><button class="outline" onclick="go(1)">＋ 美食</button><button class="outline" onclick="go(5)">＋ 市集與節慶</button><button class="outline" onclick="custom()">＋ 自訂</button><button class="outline" onclick="transportBox()">＋ 交通</button><button class="link" onclick="sortDay()">就近排序</button>${backup?'<button class="link" onclick="undo()">復原</button>':''}</div>
 ${rr.map(r=>r.x.transport?transportCard(r,rr.length):(({p,x,i,start,end,leg,desc,url,mode})=>`${i?`<div class="leg"><select aria-label="第${i+1}站交通" onchange="edit(${i},'mode',this.value)">${options(Object.entries({...modes,auto:'自動 · '+modes[mode]}),x.mode)}</select><input aria-label="前往第${i+1}站分鐘" type="number" min="0" max="1440" value="${leg}" onchange="edit(${i},'leg',this.value)"> 分<span>${esc(desc)}</span>${link(url,'查路線')}<button class="link" onclick="transportBox(-1,${i})">＋ 插入交通</button></div>`:''}
 <div class="stop"><span class="idx">${i+1}</span><div><small>${start} – ${end}　${esc(p.t)}</small><button class="stopname" onclick="${x.id==='manual'?'transfer':'inspect'}(${i})">${esc(p.n)}</button>${eventBadge(p)}
 <div class="row controls"><label>停留 <input aria-label="停留分鐘" type="number" value="${x.m}" min="0" max="1440" onchange="edit(${i},'m',this.value)"> 分</label><button onclick="move(${i},-1)" aria-label="上移" ${i===0?'disabled':''}>↑</button><button onclick="move(${i},1)" aria-label="下移" ${i===rr.length-1?'disabled':''}>↓</button><button onclick="transfer(${i})">改日</button><button onclick="removeAt(${i})" aria-label="刪除">${icon('close')}</button></div></div></div>`)(r)).join('')||'<p class="empty">今天尚未加入停靠點。可從一日提案整組加入。</p>'}</div>
 <section class="planright"><div class="actions"><button class="outline" onclick="walkDay(this)">更新步行路線</button><button class="outline" onclick="sketch()">離線路線</button></div><div class="trip">${audit(rr)}</div><div class="summary"><small>${rr.length} 站　／　含站間交通</small><h2>${rr.length?d.start+' — '+rr.at(-1).end:'時間待填'}</h2><p>共 ${hm(tot)}　·　移動 ${hm(rr.reduce((s,r)=>s+r.leg,0))}</p></div>
 ${rr.length?'<div id="map"></div><p id="mapnote" class="muted"></p>':''}
 <p class="muted">時間從當天開始算起；首站前、末站後交通可用「＋交通」插入。未加入的移動與用餐不會計算。指定班次以查詢結果為參考，其他交通為估值。請按「查路線」核對後直接改分鐘，轉乘另留至少 20 分鐘。</p>
 <button class="outline wide" onclick="go(2)">挑選一日提案 →</button></section></div></div>`
 if(rr.length)drawMap(rr.map(r=>r.p),true)
 let sc=$('.days'),ac=$('.days .chosen');sc.scrollLeft=ac.offsetLeft-sc.offsetLeft-sc.clientWidth/2+ac.clientWidth/2
}
function restore(){if(!confirm('以原始草稿取代當日內容？'))return;checkpoint();state.days[state.day]={...newDay(base[state.day]),settings:{variants:config().variants}};refreshPlan()}
function ideas(){
 let arr=routes.map((x,i)=>[...x,i]).filter(x=>(!routeType||x[4]===routeType)&&(!country||items(x[3]).some(y=>db[y.id].c===country)))
 root.innerHTML=heading('DAY TRIPS　/　54 ROUTES','一日提案','從五條驚喜散步、冬季追雪到整日小旅行。點開看停靠順序，再選擇加入哪一天。')+`<div class="wrap content">
 
 <div class="tools"><select aria-label="提案國家" onchange="country=this.value;ideas()">${options([['','全部國家'],...countries.map(c=>[c,c])],country)}</select><select aria-label="提案類型" onchange="routeType=this.value;ideas()">${options([['','全部提案'],...['驚喜','一日遊','追雪','自駕','散步'].map(c=>[c,c])],routeType)}</select><span>${arr.length} 條路線</span></div>
 <div class="grid idea" data-total="${arr.length}">${arr.slice(0,limit).map(([title,note,start,ids,type,i])=>{let a=items(ids).map(place),hero=a.find(x=>x.g!=='交通')||a[0];return `<button class="card body" onclick="routeBox(${i})"><div class="photo"><img loading="lazy" decoding="async" src="${hero.img}" alt="${esc(hero.sample||hero.n)}" loading="lazy" decoding="async"><span>${type} · ${hero.c}</span></div><div class="copy"><small>${start}　/　${a.length} 站</small><h3>${esc(title)}</h3><p>${esc(note)}</p><strong>預覽並加入 →</strong></div></button>`}).join('')||'<p>這個組合沒有提案，請改選其他類型。</p>'}</div></div>`
}
function buildRoute(i){let [title,note,start,ids,type]=routes[i];let list=items(ids,type==='自駕'||i===12||i===15);if(i===5)list[3].mode='car';if(i===1)list.forEach(x=>x.mode='walk');if(i===13)list[1].leg=20;return {title,note,start,list}}
function routeBox(i){let r=buildRoute(i),rr=rows(r)
 modal(`<div class="pad"><small>${routes[i][4]}　 ·　${r.start} 起</small><h2>${esc(r.title)}</h2><p>${esc(r.note)}</p>
 ${rr.map(({p,x,start,i})=>`<div class="nearrow"><b>${start}</b><span>${esc(p.n)}　<small>${x.m} 分</small></span>${link(gm(p),'地圖')}</div>`).join('')}
 <p class="muted">時間含站間粗估，請在行程內調整。接在最後會沿用當日時間與備註，替換則保留住宿。</p>
 <select id="target" aria-label="套用日期" onchange="targetInfo()">${dateOptions()}</select><p class="muted" id="targetInfo"></p>
 <div class="actions"><button class="main" onclick="applyRoute(${i},false)">接在最後</button><button class="outline" onclick="applyRoute(${i},true)">替換當天</button></div></div>`);targetInfo()
}
function targetInfo(){let i=+$('#target').value;$('#targetInfo').textContent='當天已有 '+state.days[i].list.length+' 站，住宿 '+state.days[i].night}
function applyRoute(i,replace){let j=+$('#target').value,r=buildRoute(i);if(replace&&!confirm('替換 '+date(j)+' 的景點、標題與備註？住宿保留。'))return;checkpoint();state.day=j;if(replace)Object.assign(day(),r);else day().list.push(...r.list);save();go(3);notice('已加入 '+date(j))}
function blockPreview(b){
 let block=base.slice(8,14).map(newDay)
 if(b){block.pop();block[2].note=block[2].note.replace(privateText.blockNote,'');block.unshift({...buildRoute(29),night:privateText.blockNight})}
 modal(`<div class="pad"><small>${esc(date(8))} — ${esc(date(13))}　／　替換預覽</small><h2>${b?privateText.blockLabels[1]:privateText.blockLabels[0]}</h2>${block.map((d,i)=>`<p>${date(i+8)}　${esc(d.title)}<br><small>宿　${esc(d.night)}</small></p>`).join('')}<p>這六天的自訂內容會被取代。住宿及團期需另行確認。其他日期不變。</p><button id="swap" class="main wide">確認替換這六天</button></div>`)
 $('#swap').onclick=()=>{checkpoint();block.forEach((d,i)=>d.settings={variants:state.days[i+8].settings?.variants});state.days.splice(8,6,...block);state.day=8;save();go(3)}
}

