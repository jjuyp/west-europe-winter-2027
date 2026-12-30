const seasonPics={"ev_de_cologne": ["season/ev_de_cologne.jpg", "https://koelnerkarneval.de/meldung/update-wetterlage-koelner-rosenmontagszug-nicht-gefaehrdet"], "ev_fr_chandeleur": ["season/ev_fr_chandeleur.jpg", "https://www.marmiton.org/chandeleur/ce-que-personne-ne-vous-dit-sur-la-cuisson-des-crepes-et-qui-change-tout-a-la-chandeleur-s4123978.html"], "ev_lu_carnival": ["season/ev_lu_carnival.jpg", "https://www.tageblatt.lu/Luxemburg/Am-Sonntag-startet-mit-der-Cavalcade-de-Diekirch-die-Saison-der-Karnevalsumzuege-25012.html"], "ev_lu_ice": ["season/ev_lu_ice.jpg", "https://www.luxembourg-city.com/en/place/cityadventures/kockelscheuer-ice-rink"], "ev_be_vintage": ["season/ev_be_vintage.jpg", "https://www.visit.brussels/en/visitors/what-to-do/100-percent-vintage-shopping/evenements-vintage"], "ev_be_bruges": ["season/ev_be_bruges.jpg", "https://www.visitbruges.be/nl/wat-te-doen/shopping/markten-in-brugge"], "ev_be_fish": ["season/ev_be_fish.jpg", "https://www.visitbruges.be/en/things-to-do/culture-and-heritage/vismarkt-fish-market"], "ev_be_gent": ["season/ev_be_gent.jpg", "https://visit.gent.be/fr/voir-et-faire/flaner-sur-le-kouter"], "ev_nl_waterloo": ["season/ev_nl_waterloo.jpg", "https://www.iamsterdam.com/uit/agenda/winkelen/markten/waterloopleinmarkt"], "ev_nl_dapper": ["season/ev_nl_dapper.jpg", "https://www.iamsterdam.com/en/whats-on/calendar/shopping/markets/dappermarkt"], "ev_nl_carnival": ["season/ev_nl_carnival.jpg", "https://www.iamexpat.nl/lifestyle/events-festivals-netherlands/maastricht-carnival"], "ev_nl_ice": ["season/ev_nl_ice.jpg", "https://www.jaapeden.nl/dsc01908-scaled-1-jpg-2/"], "ev_be_aalst": ["season/ev_be_aalst.jpg", "https://www.persinfo.org/nl/nieuws/artikel/de-melkmoilen-bedesterd-en-possensje-winnaars-van-de-96ste-stoet/65055"], "ev_fr_broglie": ["season/ev_fr_broglie.jpg", "https://www.jds.fr/strasbourg/marche/marche-de-strasbourg-broglie-5536_L"], "ev_lu_gare": ["season/ev_lu_gare.jpg", "https://www.luxembourg-city.com/en/place/market/market-garer-maart"]};
for(const [id,[path,credit]] of Object.entries(seasonPics))db[id]&&Object.assign(db[id],{img:typeof photoData==='undefined'?path:photoData[path],credit,sample:'歷屆活動或場地參考圖'})
for(const [id,xy] of Object.entries({ev_be_gent:[51.04995,3.723302],ev_be_bruges:[51.205026,3.217743],ev_lu_carnival:[49.86914,6.16133],ev_be_fish:[51.20791,3.22834],ev_nl_dapper:[52.36315,4.92729],ev_fr_chandeleur:[48.5835,7.7458],ev_de_cologne:[50.9413,6.9583]}))Object.assign(db[id],{xy,approx:true})
function variant(name,use){if(!window.__westMember)return memberEntry();
 const d=day(),{variants:bank={},...settings}=config(),v=name==='原始'?planSource(state.day,name):bank[name]
 if(!use&&name==='原始'||use&&!v||!use&&v&&!confirm('覆寫方案 '+name+'？'))return
 checkpoint()
 const snap=structuredClone({...d,settings})
 if(use){const copy=structuredClone(v);state.days[state.day]={...copy,settings:{...copy.settings,variants:bank}};bank['切換前']=snap}
 else{bank[name]=snap;config().variants=bank}
 refreshPlan()
}
function variantInfo(d){
 const c=d.settings||{}
 return `<p>住宿　${esc(c.hotel||d.night)}　${esc(c.bags||'')}<br>${esc([c.from,c.to].filter(Boolean).join(' → '))}　${['巴士','火車','租車'].map((s,i)=>c['fare'+i]!=null?s+' €'+c['fare'+i]*(i===2?1:state.people):'').filter(Boolean).join(' / ')}<br>${esc(d.note)}</p>`
}
function safeTrip(o){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 function check(d,n){
 const c=d.settings??{}
 return obj(c)&&(!c.end||typeof c.end==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(c.end))&&d.list.every(x=>typeof x.id==='string'&&(x.routed==null||Number.isFinite(x.routed))&&(x.routeChecked==null||typeof x.routeChecked==='string'&&x.routeChecked.length<=200)&&(!x.point||Array.isArray(x.point)&&x.point.length===2&&x.point.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<=(i?180:90))))&&(!c.hours||obj(c.hours)&&Object.values(c.hours).every(h=>typeof h==='string'))&&(!c.variants||!n&&obj(c.variants)&&Object.entries(c.variants).every(([k,v])=>['A','B','晴天','雨天','雪天','切換前'].includes(k)&&valid({...o,days:Array(o.days.length).fill(v)})&&check(v,1)))
 }
 const t=o.trip
 return o.days.every(d=>check(d,0))&&(!o.original||Array.isArray(o.original)&&o.original.length<=o.days.length&&o.original.every(v=>valid({...o,days:[v],day:0})&&check(v,1)))&&(!t||obj(t)&&obj(t.votes)&&Object.entries(t.votes).every(([id,v])=>Object.hasOwn(db,id)&&Array.isArray(v)&&v.length===o.people&&v.every(b=>typeof b==='boolean'))&&[t.docs,t.expenses].every(a=>Array.isArray(a)&&a.every(x=>obj(x)&&Number.isInteger(x.i)&&x.i>=0&&x.i<o.days.length&&typeof x.name==='string'))&&[t.rate,t.budget].every(Number.isFinite))
}
let eventScope=''
function scopeOf(p,i){
 let a=state.days[i].list.map(place)
 return a.some(q=>q.t===p.t&&q.c===p.c)?0:a.some(q=>q.xy&&p.xy&&dist(q,p)<=30)?1:2
}
function scopeLabel(p,i){return '<small>'+['同城','鄰近 30 公里內','跨區或未定位'][scopeOf(p,i)]+'</small>'}
function matchesScope(p,i){return eventScope===''||scopeOf(p,i)===+eventScope}
function scopeControls(){return `<label>與每日行程的距離 <select onchange="eventScope=this.value;eventDate=String(state.day);render()">${['全部','同城','鄰近 30 公里內','跨區或未定位'].map((s,i)=>{let v=i?String(i-1):'';return '<option value="'+v+'" '+(eventScope===v?'selected':'')+'>'+s+'</option>'}).join('')}</select></label>`}
function freeTime(i){let d=state.days[i];return num(d.settings?.end||'18:00')-(rows(d).at(-1)?.time??num(d.start))}
function rankSurprises(pool,i){
 let free=freeTime(i),score=x=>x.d+(x.p.m+Math.ceil(x.d*34)>free?100:0)+(x.p.event?.tentative?8:0)+(x.p.g==='自然'||x.p.g==='水岸'?-1:0)
 return pool.sort((a,b)=>score(a)-score(b))
}
function fitNote(p){let i=state.day,m=p.m+Math.ceil(Math.min(...roots().map(q=>dist(q,p)))*34);return '<p>含來回步行粗估 '+m+' 分鐘，當日餘裕 '+freeTime(i)+' 分鐘。'+(freeTime(i)<m?'建議替換原有景點。':'仍需確認開放時段。')+'</p>'}
function lockerInfo(p){return `<h3>寄物規劃</h3>${link(gm({q:'luggage lockers '+p.q}),'找寄物櫃')}${field('寄放點、尺寸、費用與取件時間','locker','config()','text')}`}
function manualExtra(d,i){
 let pts=rows(d).filter(r=>r.p.xy),c=d.settings||{},svg=''
 if(pts.length){
 let xs=pts.map(r=>r.p.xy[1]),ys=pts.map(r=>r.p.xy[0]),min=Math.min(...xs),max=Math.max(...ys),k=Math.min(440/((Math.max(...xs)-min)*.65||.001),170/((max-Math.min(...ys))||.001))
 let points=pts.map((r,j)=>[20+(xs[j]-min)*.65*k,20+(max-ys[j])*k])
 svg=`<figure style="margin:1em 0"><figcaption>離線方位示意 · 北朝上，僅連接有座標的站點，非實際道路</figcaption><svg viewBox="0 0 480 210" style="width:100%;max-width:520px"><polyline points="${points.join(' ')}" fill="none" stroke="#cc884e" stroke-width="3"/>${points.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="10" fill="#204e53"/><text x="${x}" y="${y+4}" font-size="11" text-anchor="middle" fill="white">${pts[j].i+1}</text>`).join('')}</svg><p>${pts.map(r=>(r.i+1)+' '+esc(r.p.n)).join(' → ')}</p></figure>`
 }
 return travelNotes5(d,i)+svg+'<p>'+esc([c.locker,c.forecast,c.from,c.to].filter(Boolean).join(' · '))+'</p>'+ (window.__westMember?['原始','A','B']:[]).map(n=>{let v=planSource(i,n);return v?'<h4>'+planTitle(n)+'</h4>'+variantInfo(v)+rows(v).map(r=>r.start+' '+esc(r.p.n)).join(' → '):''}).join('')
}

function travelQuery(url){let u=new URL(url),p=u.searchParams;if(u.hostname==='api.open-meteo.com')return {kind:'weather',point:[+p.get('latitude'),+p.get('longitude')],date:p.get('start_date')};if(u.hostname==='routing.openstreetmap.de'){let [a,b]=u.pathname.split('/').at(-1).split(';').map(s=>s.split(',').map(Number).reverse());return {kind:'walking',from:a,to:b}}if(u.hostname==='overpass-api.de'){let q=p.get('data'),m=q.match(/around:1500,(-?[0-9.]+),(-?[0-9.]+)/),category=['amenity=pharmacy','amenity=toilets','luggage_locker','shop=supermarket'].findIndex(t=>q.includes(t));if(m&&category>=0)return {kind:'nearby',point:[+m[1],+m[2]],category}}if(u.hostname==='api.frankfurter.dev')return {kind:'exchange'};throw Error('unsupported service')}
function travelLabel(r){let m=r.__west||{};return (m.cached?'快取 · ':'')+(m.source||'即時查詢')+' · '+new Date(m.at||Date.now()).toLocaleString('zh-TW')}
async function remoteJSON(url){
 const query=travelQuery(url),key='west27.api:'+(typeof cloudUser!=='undefined'&&cloudUser?.id||'guest')+':'+JSON.stringify(query),ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
 const stamp=(data,source,at=Date.now(),cached=false)=>{let result={...data,__west:{source,at,cached}};if(!cached&&window.__westMember)try{localStorage.setItem(key,JSON.stringify(result))}catch{}return result};
 try{let r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error();return stamp(await r.json(),'即時查詢')}catch{}finally{clearTimeout(timer)}
 if(typeof cloudClient!=='undefined'&&cloudClient&&cloudUser){try{let r=await cloudClient.functions.invoke('west27-travel',{body:query});if(r.error||!r.data?.data)throw Error();let at=Date.parse(r.data.checkedAt);return stamp(r.data.data,'雲端備援'+(r.data.source?' '+r.data.source:''),Number.isFinite(at)?at:Date.now(),r.data.source==='edge-cache')}catch{}}
 try{let c=window.__westMember?JSON.parse(localStorage.getItem(key)):null;if(c?.__west&&Date.now()-c.__west.at<86400000)return {...c,__west:{...c.__west,cached:true}}}catch{}throw Error('服務暫時無法使用')
}
function weatherBox(){
 const p=roots()[0],iso=tripISO(state.day),days=Math.round((Date.parse(iso)-Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})))/86400000)
 return p?`<section><h3>氣溫與降雪 · ${esc(p.n)}</h3><p>${esc(config().forecast||'')}</p>${days>=0&&days<16?act('查當日預報','forecastDay(this)'):'預報僅開放今天起 16 天內的日期。'} ${link('https://open-meteo.com/','Open-Meteo')}</section>`:''
}
async function forecastDay(btn){
 const d=day(),p=roots()[0],iso=tripISO(state.day);btn.disabled=true
 try{let response=await remoteJSON(`https://api.open-meteo.com/v1/forecast?latitude=${p.xy[0]}&longitude=${p.xy[1]}&daily=temperature_2m_min,temperature_2m_max,snowfall_sum&timezone=auto&start_date=${iso}&end_date=${iso}`),a=response.daily
 let v=[a.temperature_2m_min[0],a.temperature_2m_max[0],a.snowfall_sum[0]]
 if(!v.every(Number.isFinite)||a.time[0]!==iso||day()!==d||roots()[0]!==p)throw Error()
 checkpoint();config().forecast=`${p.n} ${iso} 預報 ${v[0]}–${v[1]} °C，降雪 ${v[2]} cm · Open-Meteo · ${travelLabel(response)}`;refreshPlan()
 }catch{notice('預報未更新，請確認網路與日期')}finally{btn.disabled=false}
}
async function exchange(btn){
 let t=trip(),old=t.rate;btn.disabled=true
 try{let a=await remoteJSON('https://api.frankfurter.dev/v2/rate/EUR/TWD')
 if(t!==trip()||old!==t.rate||a.base!=='EUR'||a.quote!=='TWD'||!Number.isFinite(a.rate)||a.rate<=0)throw Error()
 checkpoint();t.rate=a.rate;t.rateDate='Frankfurter '+a.date+' · '+travelLabel(a);refreshPlan()
 }catch{notice('無法取得匯率，保留原值，可手動填入')}finally{btn.disabled=false}
}
async function walking(a,b){
 const r=await remoteJSON('https://routing.openstreetmap.de/routed-foot/route/v1/driving/'+[a,b].map(p=>p.xy[1]+','+p.xy[0]).join(';')+'?overview=false')
 let x=r.routes[0],m=Math.ceil(x.duration/60)
 if(!Number.isFinite(m)||m<0||m>1440||!Number.isFinite(x.distance)||r.waypoints?.some(w=>w.distance>250))throw Error()
 return {m,km:x.distance/1000,checked:travelLabel(r)}
}
async function walkPair(a,b,btn){
 btn.disabled=true
 try{let r=await walking(db[a],db[b]);btn.textContent='OSM 約 '+r.m+' 分 · '+km(r.km)+' · '+r.checked}
 catch{btn.textContent='暫無路線，重試或開步行地圖'}finally{btn.disabled=false}
}
async function walkDay(btn){
 let d=day(),before=JSON.stringify(d),pairs=rows(d).filter(r=>!r.x.transport&&r.mode==='walk'&&r.a?.xy&&r.p.xy&&!r.x.pause&&(r.x.leg==null||r.x.routed!=null)),updates=[]
 if(!pairs.length)return notice('沒有可更新的步行段，手動分鐘會保留')
 btn.disabled=true
 try{for(let r of pairs){
 if(d!==day()||JSON.stringify(d)!==before)return notice('行程已變更，請重新查詢')
 try{updates.push([r.x,await walking(r.a,r.p)])}catch{}
 if(r!==pairs.at(-1))await new Promise(resolve=>setTimeout(resolve,1100))
 }
 if(d!==day()||JSON.stringify(d)!==before)return notice('已保留新行程')
 if(updates.length){checkpoint();for(let [x,res] of updates){x.leg=res.m;x.routed=res.km;x.routeChecked=res.checked}refreshPlan()}
 notice('OSM 步行路線更新 '+updates.length+' / '+pairs.length+' 段，其餘保留原值')
 }finally{btn.disabled=false}
}
function voteFiles(){if(!window.__westMember)return '<p>加入會員後可匯出及匯入票單。</p>';return `<p>跨裝置可交換個人票單，請先對好旅伴編號。匯入只取代指定旅伴的票。</p>${Array.from({length:state.people},(_,i)=>i).map(i=>act('匯出 '+(trip()['person'+i]||('旅伴 '+(i+1))),`exportVote(${i})`)).join('')}<label>匯入票單<input type="file" accept=".json" onchange="importVote(this)"></label>`}
function exportVote(i){if(!window.__westMember)return memberEntry();download('votes-'+(i+1)+'.json',JSON.stringify({i,ids:Object.keys(trip().votes).filter(id=>trip().votes[id][i])}),'application/json')}
async function importVote(input){if(!window.__westMember)return memberEntry();
 try{const {i,ids}=JSON.parse(await input.files[0].text())
 if(!Number.isInteger(i)||i<0||i>=state.people||!Array.isArray(ids)||!ids.every(id=>typeof id==='string'&&Object.hasOwn(db,id)))throw Error()
 if(!confirm('取代旅伴 '+(i+1)+' 的選票，共 '+ids.length+' 項？'))return
 checkpoint();const v=trip().votes;Object.values(v).forEach(a=>a[i]=false);for(let id of ids)(v[id]??=Array(state.people).fill(false))[i]=true;refreshPlan()
 }catch{notice('票單無效')}finally{input.value=''}
}
