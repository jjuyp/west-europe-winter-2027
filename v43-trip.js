function transport(rr){
 let modesT=['直達巴士','火車','短租自駕'],c=config()
 let arr=modesT.map((name,i)=>({name,i,cost:c['fare'+i]===undefined?null:c['fare'+i]*(i===2?1:state.people),ok:i===2||(!c['changes'+i]||(i===1&&c['changes'+i]===1&&c['gap'+i]>=20))}))
 return `<h2>交通比較</h2><p>每一天可比較一段主要交通。輸入查得的票價及分鐘，巴士限直達，火車最多一次轉乘且至少留 20 分。</p><div class="fields">${field('出發地','from','config()','text',mapTarget(rr[0]?.p))}${field('目的地','to','config()','text',mapTarget(rr.at(-1)?.p))}</div>
 ${(c.from?.trim()||rr[0])&&(c.to?.trim()||rr.length>1)?link(directions(c.from?.trim()?{q:c.from}:rr[0].p,c.to?.trim()?{q:c.to}:rr.at(-1).p),'查路線'):'請先填寫起點與終點'}　${link('https://www.flixbus.com/','FlixBus')}　${link('https://int.bahn.de/en','DB')}　${link('https://www.sncf-connect.com/','SNCF')}　${link('https://www.belgiantrain.be/','SNCB')}　${link('https://www.ns.nl/en','NS')}
 ${arr.map(({name,i,cost,ok})=>`<section><h3>${name} · ${cost==null?'待填':money(cost)} ${ok?'':'｜不符轉乘偏好'}</h3><div class="fields">${field(i===2?'全車含油、停車 €':'每人 €','fare'+i,'config()','number')}${field('總分鐘','mins'+i,'config()','number')}${i===2?'':field('轉乘次數','changes'+i,'config()','number')+field('轉乘間隔（分）','gap'+i,'config()','number')}</div></section>`).join('')}`
}
function money(n){return '€'+n.toFixed(2)+(trip().rate?' ／ NT$'+Math.round(n*trip().rate).toLocaleString():'')}
function recordTrip(e,k){
 e.preventDefault();let item=Object.fromEntries(new FormData(e.target));item.i=state.day;checkpoint();trip()[k].push(item);refreshPlan()
}
function dropTrip(k,i){checkpoint();trip()[k].splice(i,1);refreshPlan()}
function budgetView(){
 let a=trip().expenses,total=a.reduce((s,x)=>s+Number(x.amount),0)
 return `<button class="outline" onclick="exchange(this)">更新歐元匯率</button> ${esc(trip().rateDate||"手動匯率")}${budget5()}<h2>全程支出 · ${money(total)}</h2><div class="fields">${field('旅伴總預算 €','budget','trip()','number')}${field('每歐元換算台幣','rate','trip()','number')}</div><p>${trip().budget?'剩餘 '+money(trip().budget-total):'請填入預算與匯率'} </p>${Array.from({length:state.people},(_,i)=>i).map(i=>esc(trip()['person'+i]||'旅伴 '+(i+1))+'　'+money(a.reduce((s,x)=>s+Number(x.amount)*(x.who==='all'?1/state.people:+x.who===i?1:0),0))).join('<br>')}
 <form class="fields" onsubmit="recordTrip(event,'expenses')"><select aria-label="支出類別" name="type">${options(['住宿','交通','餐飲','門票','購物','其他'].map(x=>[x,x]))}</select><input name="name" required placeholder="明細"><input name="amount" type="number" step=".01" required min="0" placeholder="實付總額 €"><select name="who" aria-label="分攤">${options([['all','旅伴平分'],...Array.from({length:state.people},(_,i)=>i).map(i=>[i,trip()['person'+i]||'旅伴 '+(i+1)])],'all')}</select><button class="main">記入 ${date(state.day)}</button></form>
 ${a.map((x,i)=>`<div class="near">${date(x.i)} ${esc(x.type+' '+x.name)} · ${money(+x.amount)} ${x.who==='all'?'平分':esc(trip()['person'+x.who]||'旅伴 '+(+x.who+1))}${act('刪除',"dropTrip('expenses',"+i+")")}</div>`).join('')}
 <p>精品購物先向店家確認退稅資格，保留單據，離境前預留海關查驗時間。 ${link('https://europa.eu/youreurope/citizens/consumers/shopping/vat/indexamp_en.htm','歐盟退稅說明')}</p>`
}
function docsView(){
 let stages=['需提前預約','未預訂','已預訂','已取消']
 return `<h2>全程預訂與文件</h2><p>私人資料僅同步給有權限的旅伴。請勿填入護照、信用卡或含登入憑證的網址。</p><form class="fields" onsubmit="recordTrip(event,'docs')"><input name="name" required placeholder="車票、住宿、文件名稱"><input name="url" type="url" placeholder="訂票或私人雲端文件網址"><label>辦理期限<input type="date" name="due"></label><select name="stage" aria-label="狀態">${options(stages.map(x=>[x,x]))}</select><button class="main">加入 ${date(state.day)}</button></form>${trip().docs.map((x,i)=>`<section>${date(x.i)}　${esc(x.name)}　${link(x.url,'開啟')} ${x.due?'期限 '+esc(x.due):''}<div class="actions"><select aria-label="更新狀態" onchange="setTrip(trip().docs[${i}],'stage',this.value)">${options(stages.map(t=>[t,t]),x.stage)}</select>${act('刪除',"dropTrip('docs',"+i+")")}</div></section>`).join('')}`
}
function deskView(){
 let rr=rows(day()),c=config(),first=rr[0]?.p,q=c.hotel||day().night||first?.t||day().title
 let shortlist=[...new Set([...state.fav,...state.days.flatMap(d=>d.list.map(x=>x.id)),...Object.keys(trip().votes)])].filter(id=>db[id]).sort((a,b)=>(trip().votes[b]?.filter(Boolean).length||0)-(trip().votes[a]?.filter(Boolean).length||0))
 let local=sites.filter(p=>!p.archive&&p.xy&&rr.some(r=>r.p.t===p.t)&&!added(p.id)&&eventAvailable(p,state.day)&&['自然','在地','水岸','觀景','雨天','市集'].includes(p.g))
 let pick=local[surprise%local.length]
 let body=desk===1?transport(rr):desk===2?`<h2>住宿位置與生活機能</h2>${field('飯店名稱或地址','hotel','config()','text',q)}${field('行李寄放與入住備註','bags')}<p>${state.day&&day().night!==state.days[state.day-1].night?'今天住宿與前一晚不同，請確認行李寄放。':''}</p>${first?link(directions({q},first),'住宿到第一站時間'):''}　${link(directions({q},{q:'train station near '+q},'walking'),'步行至車站')}<section>${around(q)}</section>`:desk===3?budgetView():desk===4?docsView():desk===5?`<h2>旅伴共用投票</h2>${voteFiles()}<p>輪流在同一台裝置點選名字投票。候選包含收藏與已排入的地點，依票數排序。</p><div class="fields">${Array.from({length:state.people},(_,i)=>i).map(i=>field('旅伴 '+(i+1),'person'+i,'trip()')).join('')}</div>${shortlist.map(id=>`<section><button onclick="detail('${id}')"><b>${esc(db[id].n)}</b> · ${esc(db[id].t)}</button>${ballot(db[id])}</section>`).join('')}`:
 `<h2>${esc(day().title)}</h2>${audit(rr)}${weatherBox()}<div class="fields">${field('預計結束','end','config()','time','18:00')}${field('站間緩衝（分）','buffer','config()','number',10)}${field('午餐（分）','lunch','config()','number',60)}</div><div class="actions">${act('智慧重排', 'smartPlan()')}${act('編輯行程','go(3)')}${act('離線路線圖','sketch()')}</div>
 ${window.__westMember?`<section><h3>比較與切換備案</h3><button class="outline" onclick="compareDay()">原始方案與 A/B 比較、複製</button><p>先保存目前安排，修改後再存另一版。每版各自保存住宿、交通、時段與備註，預訂和記帳全程共用。</p>${link('https://www.google.com/search?q='+enc((first?.t||day().title)+' weather '+tripISO(state.day)),'查當地天氣')}　${act('找雨天景點',"weatherList('雨天')")}${act('找雪景',"weatherList('雪')")}
 ${['A','B','晴天','雨天','雪天','切換前'].map(n=>{let v=c.variants?.[n];return !v&&n==='切換前'?'':`<div class="near"><div><b>${n}</b> ${v?esc(v.start+'–'+(rows(v).at(-1)?.end||v.start)+' · '+v.list.map(x=>place(x).n).join('、')):'尚未儲存'}</div><div class="actions">${n==='切換前'?'':act('存入',"variant('"+n+"',false)")}${v?act('套用',"variant('"+n+"',true)"):''}</div></div>`}).join('')}</section>`:''}
 ${pick?`<h3>今日驚喜</h3>${act("查看推薦與替換","daily()")}`:''}
 <section><h3>逐站時段與拍照</h3>${rr.map(({p,start,end})=>!p.id?'':`<div class="near"><div>${start}–${end} ${esc(p.n)}<p>${dusk(p)?'日落前 45 分鐘約 '+clock(dusk(p)-45)+'，戶外取景參考':''}</p>${link(gm(p),'定位')}</div>${act(hours(p)||'補開放時段',"windowEdit('"+p.id+"')")}</div>`).join('')}</section>`
 root.innerHTML=`<div class="wrap content trip"><div class="actions"><h1>旅行工具</h1><select aria-label="規劃日期" onchange="chooseDay(this.value)">${dateOptions()}</select>${backup?act('復原','undo()'):''}</div><div class="actions">${tabsTrip.map((s,i)=>`<button class="${desk===i?'main':'outline'}" onclick="desk=${i};render()">${s}</button>`).join('')}</div>${saveFail?'<p class="warn">無法自動儲存，請下載 JSON。</p>':''}${body}</div>`
}
function weatherList(t){let c=day().list.map(place).find(x=>x.c)?.c;go(0);if(t==='雪')query=t;else{country=c||'';cat=t}render()}
function sketch(){
 let a=rows(day()).filter(r=>r.p.xy)
 if(!a.length)return notice('這天缺少座標')
 let xs=a.map(r=>r.p.xy[1]*.65),ys=a.map(r=>-r.p.xy[0]),min=Math.min,max=Math.max,k=280/max(.001,max(...xs)-min(...xs),max(...ys)-min(...ys))
 let pts=a.map((r,i)=>[20+(xs[i]-min(...xs))*k,20+(ys[i]-min(...ys))*k])
 modal(`<div class="pad"><h2>${date(state.day)} 路線示意</h2><p>北方朝上，僅含有座標的站點，無道路底圖。</p><svg viewBox="0 0 320 320"><polyline points="${pts.join(' ')}" stroke="#a65b38" fill="none"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="10" fill="#17483b"/><text x="${x}" y="${y+4}" font-size="11" fill="white" text-anchor="middle">${a[i].i+1}</text>`).join('')}</svg>${a.map(r=>'<p>'+(r.i+1)+' '+esc(r.p.n)+' '+r.p.xy.join(', ')+'</p>').join('')}</div>`)
}
let desk=0,surprise=0
const tabsTrip=['行程檢查','交通比較','住宿與周邊','預算與記帳','預訂與文件','旅伴投票']
function trip(){return state.trip??={votes:{},expenses:[],docs:[],rate:0,budget:0}}
function config(){return day().settings??={}}
function setTrip(o,k,v){checkpoint();if(k==='rate')delete o.rateDate;o[k]=v;refreshPlan()}
function jumpDesk(k){desk=k;go(6)}
function field(label,k,obj='config()',type='text',def=''){
 let o=obj==='config()'?config():trip()
 return `<label>${label}<input type="${type}" ${type==='number'?'min="0" step="any"':''} value="${esc(o[k]??def)}" onchange="setTrip(${obj},'${k}',${type==='number'?'Math.max(0,+this.value||0)':'this.value'})"></label>`
}
const act=(s,fn)=>`<button class="outline" onclick="${fn}">${esc(s)}</button>`
function dusk(p){
 if(!p?.xy)return null
 let [lat,lon]=p.xy,R=Math.PI/180,b=2*Math.PI*(Math.floor((Date.parse(tripISO(state.day))-Date.UTC(new Date(tripISO(state.day)).getUTCFullYear(),0,1))/86400000)+1)/365
 let eq=229.18*(.000075+.001868*Math.cos(b)-.032077*Math.sin(b)-.014615*Math.cos(2*b)-.040849*Math.sin(2*b))
 let dec=.006918-.399912*Math.cos(b)+.070257*Math.sin(b)-.006758*Math.cos(2*b)+.000907*Math.sin(2*b)-.002697*Math.cos(3*b)+.00148*Math.sin(3*b)
 return Math.round(780-4*lon-eq+4*Math.acos((Math.cos(90.833*R)-Math.sin(lat*R)*Math.sin(dec))/(Math.cos(lat*R)*Math.cos(dec)))/R)
}
function hours(p,settings=config()){
 let w=new Date(tripISO(state.day)+'T12:00:00Z').getUTCDay()
 return settings.hours?.[p.id]||({d3:w===6?'08:00-16:00':'08:00-18:00',d4:w===6?'10:00-17:00':'10:00-20:00',ev_fr_broglie:'07:00-13:00',l8:'07:30-14:00',ev_lu_gare:'07:30-14:00',A11:w%6?'09:00-14:00':'09:00-15:00',B09:'08:00-14:00',ev_be_bruges:'08:00-13:30',ev_be_gent:'07:00-16:00',L12:'09:30-17:00',ev_be_vintage:'10:00-18:00',H04:w===0?'12:00-18:00':w===5?'10:00-21:00':'10:00-20:00',o4_0:'09:00-17:00',d56:'09:00-17:10',f27:w===0?'10:00-14:00':w===6?'08:00-17:00':w===5?'':'08:00-18:00'})[p.id]||''
}
function audit(rr,d=day()){let settings=d.settings||{};
 let issues=[],unknown=0,walk=0,transit=0,stay=0
 for(let {p,x,time,leg,mode,a,conflict,gap} of rr){
 let t=time-x.m,h=hours(p,settings),sun=dusk(p)
 stay+=x.m;transit+=leg
 if(mode==='walk'&&a)walk+=dist(a,p)??0
 if(x.transport){if(conflict)issues.push(p.n+'｜'+conflict);if(gap)issues.push(p.n+'｜'+gap);continue}if(x.pause)continue
 if(!eventAvailable(p,state.day))issues.push(p.n+'｜當天無此活動')
 else if(h==='休')issues.push(p.n+'｜休館')
 else if(h&&(t<num(h.slice(0,5))||time>num(h.slice(-5))))issues.push(p.n+'｜超出 '+h)
 else if(!h&&!p.event?.time)unknown++
 if(p.event?.tentative)issues.push(p.n+'｜營運待確認')
 if(p.event?.time&&(t>num(p.event.time)||time<=num(p.event.time)))issues.push(p.n+'｜未涵蓋開場 '+p.event.time)
 if(sun&&time>sun&&['自然','水岸','觀景','城堡'].includes(p.g))issues.push(p.n+'｜日落約 '+clock(sun))
 if(a&&p.t!==a.t&&leg<20&&mode==='transit')issues.push(p.n+'｜跨城移動時間偏短')
 }
 const slack=num(settings.end||'18:00')-(rr.at(-1)?.time??num(d.start))
 if(slack<30)issues.push('距離預計結束時間不足 30 分鐘或已超時')
 if(walk>8||stay+transit>600)issues.push('行程較長，建議刪減或移至備案')
 return '<div class="stats">'+[['停留',hm(stay)],['移動',hm(transit)],['剩餘',slack+' 分'],['步行下限',walk.toFixed(1)+' km']].map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('')+'</div><p>步行僅計有座標的站間直線距離。'+unknown+' 站缺完整時段。</p>'+issues.map(i=>'<p class="warn">'+esc(i)+'</p>').join('')
}
function windowEdit(id){
 let a=prompt('當地開放時段，例如 09:00-17:00，休館填「休」，清空則恢復預設',hours(db[id]))
 if(a===null)return
 if(a&&a!=='休'&&(!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(a)||a.slice(0,5)>=a.slice(-5)))return notice('請輸入有效時段')
 checkpoint();(config().hours??={})[id]=a;refreshPlan()
}
function smartPlan(){
 let d=day(),arr=structuredClone(d.list.filter(x=>!x.pause)),out=[],t=num(d.start),lunch=false,rest=t,prev
 if(!arr.length||!confirm('保留首站，依時段與距離重排，重算站間交通並插入用餐及休息。可按復原。'))return
 checkpoint()
 function pause(label,m){if(m){out.push({id:'manual',label,m,mode:'auto',leg:0,pause:true});t+=m}}
 while(arr.length){
 if(prev&&t>=720&&!lunch){pause('午餐',minutes(config().lunch??60));lunch=true;rest=t}
 else if(prev&&t-rest>=150){pause('休息',15);rest=t}
 function score(x){let p=place(x),h=hours(p);return (p.event?.time?num(p.event.time)-t:h&&h!=='休'?num(h.slice(-5))-t:1000)+Math.min(300,(dist(place(prev),p)??10)*10)}
 if(prev)arr.sort((a,b)=>score(a)-score(b))
 let x=arr.shift(),p=place(x);clearRoute(x)
 if(prev){x.leg=minutes(rows({start:'00:00',list:[prev,x]})[1].leg+(config().buffer??10));t+=x.leg}
 let open=p.event?.time||hours(p).slice(0,5)
 if(open&&open!=='休'&&num(open)>t)pause('等待開放',num(open)-t)
 out.push(x);t+=x.m;prev=x
 }
 d.list=out;refreshPlan()
}
function around(q){return ['train station','supermarket','restaurant','pharmacy','public toilet','luggage storage','luxury shopping'].map((x,i)=>link(gm({q:x+' near '+q}),['車站','超市','餐廳','藥局','廁所','寄放行李','精品街'][i])).join('　')}
function nearby(id,m=30){nearPanel(id,m)}
function vote(id,i){checkpoint();let v=trip().votes[id]??=Array(state.people).fill(false);v[i]=!v[i];save();if(pop.open)detail(id);else render()}
function ballot(p){let v=trip().votes[p.id]||[];return `<div class="actions">${Array.from({length:state.people},(_,i)=>i).map(i=>act((v[i]?'✓ ':'')+(trip()['person'+i]||'旅伴 '+(i+1)),`vote('${p.id}',${i})`)).join('')} ${v.filter(Boolean).length} 票</div>`}
