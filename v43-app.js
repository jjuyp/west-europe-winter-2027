'use strict'
const $=s=>document.querySelector(s),root=$('#root'),pop=$('#pop'),esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k])),enc=encodeURIComponent
const icons={heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',cal:'M3 5h18v16H3zM3 10h18M7 2v5M17 2v5',plus:'M12 4v16M4 12h16',close:'m5 5 14 14M5 19 19 5',check:'m4 12 5 5L20 6',book:'M2 4q6-2 10 1 4-3 10-1v16q-5-2-10 1-4-3-10-1zM12 5v16'}
function icon(k,w=18){return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${icons[k]}"/></svg>`}
const all=Object.values(db),foods=all.filter(p=>p.g==='餐飲'),sites=all.filter(p=>p.g!=='餐飲'),countries=['德國','法國','盧森堡','比利時','荷蘭'],pages=['探索景點','城鎮美食','一日提案','我的行程','旅行手冊','市集與節慶','旅行工具'],key='west27.v3'
const pad=n=>String(n).padStart(2,'0'),date=i=>tripISO(i).slice(5).replace('-','/')+' '+['日','一','二','三','四','五','六'][new Date(tripISO(i)+'T12:00:00Z').getUTCDay()],clock=a=>(a>=1440?'次日 ':'')+pad(Math.floor(a/60)%24)+':'+pad(a%60),hm=a=>a>=60?Math.floor(a/60)+' 小時'+(a%60?' '+a%60+' 分':''):a+' 分',num=s=>Number(s.slice(0,2))*60+Number(s.slice(-2))
const link=(url,label,cls='link')=>/^https?:\/\//.test(url)?`<a rel="noopener noreferrer" target="_blank" class="${cls}" href="${esc(url)}">${esc(label)} ↗</a>`:'',gm=p=>'https://www.google.com/maps/search/?api=1&query='+enc(mapTarget(p)),directions=(a,b,m='transit')=>'https://www.google.com/maps/dir/?api=1&origin='+enc(mapTarget(a))+'&destination='+enc(mapTarget(b))+'&travelmode='+m
function items(ids,car=false){return ids.trim()?ids.trim().split(/\s+/).map(s=>{let [id,m]=s.split(':');return {id,m:+m||db[id].m,mode:car?'car':'auto'}}):[]}
const newDay=([title,note,start,ids,night])=>({title,note,start,list:items(ids),night})
function localISODate(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function isISODate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const n=Date.parse(s+'T12:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s}
let state={days:base.map(newDay),day:0,fav:[],startDate:localISODate(),people:3},page=0,country='',town='',cat='',query='',favorite=false,mapOn=false,limit=12,routeType='',map=null,markers={},backup,tm,saveFail=false
function valid(o){return !!o&&Array.isArray(o.days)&&o.days.length>=1&&o.days.length<=31&&isISODate(o.startDate)&&Number.isInteger(o.people)&&o.people>=1&&o.people<=12&&Number.isInteger(o.day)&&o.day>=0&&o.day<o.days.length&&Array.isArray(o.fav)&&o.fav.every(i=>Object.hasOwn(db,i))&&o.days.every(d=>[d.title,d.note,d.night].every(v=>typeof v==='string')&&/^([01]\d|2[0-3]):[0-5]\d$/.test(d.start)&&Array.isArray(d.list)&&d.list.every(x=>transportValid(x)&&(Object.hasOwn(db,x.id)||x.id==='manual'&&typeof x.label==='string')&&Number.isInteger(x.m)&&x.m>=0&&x.m<=1440&&['auto','walk','car','transit'].includes(x.mode)&&(x.leg==null||Number.isInteger(x.leg)&&x.leg>=0&&x.leg<=1440)))}
// Legacy unscoped browser data is not loaded automatically. Owner may explicitly import a JSON backup.
function save(){if(eventDate!=='')eventDate=String(state.day);if(window.__westMember&&typeof memberChanged==='function')memberChanged();else saveFail=false;}
const day=()=>state.days[state.day],place=x=>x.transport?transportPlace(x):x.id==='manual'?{n:x.label,en:'自訂項目',q:x.point?.join(',')||x.label,xy:x.point,t:'自訂',g:'自訂'}:db[x.id]
function notice(msg){clearTimeout(tm);$('#toast').textContent=msg;$('#toast').classList.add('on');tm=setTimeout(()=>$('#toast').classList.remove('on'),3200)}
function modal(html){pop.innerHTML=`<button aria-label="關閉" class="x" onclick="pop.close()">${icon('close',21)}</button>${html}`;if(!pop.open)pop.showModal();pop.scrollTop=0;enter(pop)}
pop.onclick=e=>{if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left||e.target===pop&&e.clientX>pop.getBoundingClientRect().right)pop.close()}
function checkpoint(){backup=JSON.stringify(state)}
function undo(){if(backup){let prev=JSON.parse(backup);backup=null;state=prev;save();render();notice('已復原上一次變更')}}
function options(list,selected){return list.map(([v,t])=>`<option value="${esc(v)}" ${v==selected?'selected':''}>${esc(t)}</option>`).join('')}
const dateOptions=(i=state.day)=>options(state.days.map((x,j)=>[j,date(j)+'　'+x.title]),i)
function chooseDay(i){state.day=+i;if(page===5&&eventDate!=='')eventDate=String(i);save();render()}
function go(p){lens5="";page=p;if(p===5&&eventDate!=='')eventDate=String(state.day);query=town=country=cat=routeType='';favorite=false;mapOn=false;limit=12;pop.close();render();scrollTo(0,0);enter(root.firstElementChild)}
function render(){if(eventDate!=='')eventDate=String(state.day);clearTimeout(typing);if(map){map.remove();map=null}markTab();if(page<2)browse();if(page===2)ideas();if(page===3)planner();if(page===4)handbook();if(page===5)eventBrowse();if(page===6)deskView();if(page!==0)root.insertAdjacentHTML('afterbegin',shortcuts());chapter();folio5()}
function filters(){
 let pool=(page===1?foods:sites).filter(p=>!country||country===p.c),towns=[...new Set(pool.map(p=>p.t))],groups=[...new Set(pool.map(p=>p.r).filter(x=>x&&!towns.includes(x)))]
 return `<div class="filters"><div class="countries">${['',...countries].map(x=>`<button onclick="region('${x}')" class="${x===country?'chosen':''}">${x||'全部國家'}</button>`).join('')}</div>
 <div class="tools"><select aria-label="選擇城鎮" onchange="town=this.value;refresh()">${options([['','所有城鎮'],...groups.map(t=>[t,t+'全區']),...towns.map(t=>[t,t])],town)}</select>
 ${page===0?`<select aria-label="景點類別" onchange="cat=this.value;refresh()">${options([['','所有類型'],['小景點','小景點（10–45 分鐘）'],...[...new Set(sites.map(p=>p.g))].map(t=>[t,t])],cat)}</select>`:''}
 <label class="search">${icon('search')}<input type="search" value="${esc(query)}" aria-label="搜尋" placeholder="${page?'搜尋店名、料理':'搜尋景點、城鎮'}" oninput="query=this.value;typeSearch(event)"></label>
 <button class="outline ${favorite?'chosen':''}" onclick="favorite=!favorite;render()">${icon('heart')} 收藏</button>
 ${!page?`<button class="outline ${mapOn?'chosen':''}" onclick="mapOn=!mapOn;render()">${icon(mapOn?'book':'map')} ${mapOn?'清單':'地圖'}</button>`:''}</div></div>`
}
function region(v){lens5="";country=v;town=cat=query='';limit=12;render();enter(document.querySelector('.scenery'));enter(document.querySelector('#results .section'))}
function refresh(){limit=12;results();sync5()}
function browse(){
 root.innerHTML=`${page===0?`${panorama()}${shortcuts()}`:heading('LOCAL TABLE','城鎮美食','從地方料理挑一間店，留一小時好好吃飯。菜色與冬季店休請以店家公告為準。')}
 <div class="wrap content">${page===0?dateRangeBar():''}${filters()}<div class="layout"><div id="results"></div><aside id="rail"></aside></div></div>`
 results();rail()
}
function heading(k,n,d){return `<section class="wrap head"><small>${k}</small><h1>${n}</h1><p>${d}</p></section>`}
function fold(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('騰','滕').replaceAll('斯特拉斯','史特拉斯').replaceAll('埃及桑','埃吉桑').replaceAll('根根巴哈','根根巴赫')}
const lead=['d0','f2','l0','B05','F01','d30','f23','l34','C01','G05','d48','E01','d93','f39','l52','A01','E06','d78','D01']
const leadFood=countries.map(c=>foods.find(p=>p.c===c)?.id)
function pool(){const term=fold(query.trim());let ids=page?leadFood:lead;let data=(page?foods:sites).filter(p=>matches5(p)&&(!country||p.c===country)&&(!town||p.t===town||p.r===town)&&(!cat||(cat==='小景點'?p.micro===true:cat===p.g))&&(!favorite||state.fav.includes(p.id))&&(!query||searchText(p).includes(term)))
 return data.sort((a,b)=>rank(a)-rank(b))
 function rank(p){let i=ids.indexOf(p.id);return i>=0?i:(p.archive?500:p.top?30:50)}
}
function results(){
 if(map){map.remove();map=null}
 let data=pool(),n=data.length
 $('#results').innerHTML=`<div class="row section"><h2>${favorite?'我的收藏':town||country||(page?'各地餐桌':'五國景點')}</h2><span>${n} ${page?'家':'個地點'}</span>${country||town||cat||query||favorite?'<button class="link" onclick="favorite=false;region(\'\')">清除篩選</button>':''}</div>
 ${mapOn?'<div id="map"></div><p class="muted" id="mapnote"></p>':''}
 ${n?`<div class="grid">${data.slice(0,limit).map(card).join('')}</div>${limit<n?`<button class="more outline" onclick="more()">載入更多　${Math.min(limit,n)} / ${n} ＋</button>`:''}`:'<div class="empty">找不到符合的項目。<button class="link" onclick="favorite=false;region(\'\')">顯示全部</button></div>'}`
 if(mapOn)drawMap(data)
}
function more(){let a=pool(),k=limit;limit+=18;$('.grid').insertAdjacentHTML('beforeend',a.slice(k,limit).map(card).join(''));if(limit>=a.length)$('.more').remove();else $('.more').textContent='載入更多　'+limit+' / '+a.length+' ＋'}
const added=id=>day().list.some(x=>x.id===id)
function fav(id){if(state.fav.includes(id))state.fav=state.fav.filter(x=>x!==id);else state.fav.push(id);save();if(favorite&&page<2)results();if(favorite&&page===5)render();document.querySelectorAll('.fav'+id).forEach(el=>{el.classList.toggle('liked',state.fav.includes(id));el.setAttribute('aria-pressed',state.fav.includes(id))})}
function heart(id){return `<button aria-label="收藏 ${esc(db[id].n)}" aria-pressed="${state.fav.includes(id)}" class="fav fav${id} ${state.fav.includes(id)?'liked':''}" onclick="fav('${id}')">${icon('heart',20)}</button>`}
function plus(id){return `<button data-place="${id}" class="add ${added(id)?'already':''}" onclick="quick('${id}')" aria-label="將${esc(db[id].n)}加入所選日期">${icon(added(id)?'check':'plus',18)} ${added(id)?'已排入':'加入'}</button>`}
function card(p){
 let food=p.g==='餐飲'
 return `<article class="card ${food?'meal':''}"><button class="body" onclick="detail('${p.id}')">
 ${food?`<div class="photo"><img src="${esc(p.img)}" alt="${esc(p.sample)}" loading="lazy" decoding="async"><span>${esc(p.t)} · 料理示意</span></div>`:`<div class="photo">${p.img?`<img loading="lazy" decoding="async" alt="${esc(p.sample||p.n)}" src="${esc(p.img)}">`:`<div class="activity-no-photo"><strong>${esc(p.event?.type||p.g)}</strong>${p.micro?'實景照片尚未核對':'實景照片待補'}</div>`}<span>${esc(p.t)}${p.sample?' · 示意':''}</span></div>`}
 <div class="copy">${food?'':`<small>${p.c}　/　${p.micro?'小景點 · ':''}${p.g}</small>`}<h3>${esc(p.n)}</h3>${food?`<b>${esc(p.en)}</b>`:''}<p>${esc(p.d.split('。')[0])}。</p>${eventBadge(p)}${page===5?scopeLabel(p,state.day):""}</div></button>${heart(p.id)}
 <div class="cardfoot">${icon('time',16)} ${hm(p.m)}${plus(p.id)}</div></article>`
}
function quick(id){if(added(id)){detail(id);return}if(!allowEvent(db[id],state.day))return;checkpoint();day().list.push(...items(id));save();if(page===3||!$('#rail')){render();notice('已加入行程');return}rail();let a=document.querySelector('[data-place='+CSS.escape(id)+']');if(a){a.classList.add('already');a.innerHTML=icon('check')+' 已排入';a.setAttribute('aria-label',db[id].n+' 已排入，查看詳情');pulse(a)}notice('已加入 '+date(state.day)+' · '+db[id].n)}
function rail(){
 $('#rail').innerHTML=`<div class="asidehead"><small>DAY ${pad(state.day+1)}　/　${state.days.length}</small><h2>${icon('cal',21)} 安排行程</h2><select aria-label="加入日期" onchange="chooseDay(this.value)">${dateOptions()}</select></div>
 <div class="asidelist">${day().list.map((x,i)=>`<div><span>${pad(i+1)}</span><button onclick="inspect(${i})">${esc(place(x).n)}</button><button class="remove" aria-label="移除${esc(place(x).n)}" onclick="removeAt(${i})">${icon('close',15)}</button></div>`).join('')||'<p>選擇景點或店家，按「加入」排到這一天。</p>'}</div>
 <div class="railfoot"><p>${day().list.length} 站　·　停留 ${hm(day().list.reduce((s,x)=>s+x.m,0))}</p><button class="main wide" onclick="go(3)">編輯當日行程 →</button>${backup?'<button class="link" onclick="undo()">復原上次變更</button>':''}</div>`
}
function inspect(i){let x=day().list[i];if(x.id!=='manual')detail(x.id);else go(3)}
function detail(id){
 let p=db[id],food=p.g==='餐飲',near=foods.filter(x=>x.t===p.t&&x.id!==id),c=old.C.find(x=>x.t===p.t)
 let other=sites.filter(x=>x.t===p.t&&x.id!==id&&!x.archive&&x.g!=='交通'&&x.g!=='美食').sort((a,b)=>(dist(p,a)??999)-(dist(p,b)??999))[0]
 let more=p.tip||(!food&&other?`同一帶可接著看「${other.n}」，另留 ${other.m} 分鐘。`:'')
 let detail=[p.d,p.extra||'',more].join('');if(detail.length>200)detail=p.d
 modal(`<div class="bigpic">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.sample||p.n)}">`:`<div class="activity-no-photo"><strong>${esc(p.event?.type||p.g)}</strong>實景照片待補</div>`}${heart(id)}</div><div class="pad">
 <small>${p.c}　/　${p.t}　·　${p.g}　·　${hm(p.m)}</small><h2>${esc(p.n)}</h2><b>${esc(p.en)}</b>
 <p>${esc(detail)}</p>${eventDetails(p)}${p.info?`<p class="muted">${esc(p.info)}</p>`:''}
 <div class="actions">${link(gm(p),'Google 地圖')}${link(p.link,food?'店家與菜單':'景點資訊')}${link(p.route,'查原起點交通')}${p.xy&&!food?`<button class="link" onclick="focusPlace('${id}')">看圖釘</button>`:''}</div>
 <div class="trip"><div class="actions"><button class="outline" onclick="nearPanel('${id}')">附近探索</button><button class="outline" onclick="jumpDesk(5)">三人投票</button></div>${ballot(p)}</div><div class="dateadd"><select id="addDate" aria-label="指定日期">${dateOptions()}</select><button class="main" onclick="addOne('${id}')">＋ 加入行程</button></div>
 ${near.length&&!food?`<h3>${p.t}吃什麼</h3>${c?`<p>${esc(c.dish[0]+' · '+c.dish[2])}</p>`:''}${near.map(x=>`<div class="near"><button onclick="detail('${x.id}')"><b>${esc(x.n)}</b><br>${esc(x.en)}</button><button class="link" onclick="addOne('${x.id}')">＋ 加入</button></div>`).join('')}`:''}
 <p class="muted">${esc(p.sample||'景點參考圖')}　${link(p.credit,'照片來源')} ${esc(p.by)} ${p.licenseURL?link(p.licenseURL,p.lic||'授權'):esc(p.lic||'')}${p.photoNote?'　'+esc(p.photoNote):''}${p.geoSource?'　'+link(p.geoSource,'地圖資料來源')+' · OSM © contributors':''}${p.approx?'　圖釘為建築或街區概略中心，請以實際入口導航。':''}${p.micro&&!p.img?'　'+link(p.photoSearch,'查 Wikimedia 實景照片'):''}</p></div>`)
}
function addOne(id){let i=+$('#addDate').value;if(!allowEvent(db[id],i))return;checkpoint();state.day=i;if(added(id)&&!confirm('這一天已排過，仍要再次加入嗎？')){state=JSON.parse(backup);return}day().list.push(...items(id));pop.close();save();render();notice('已加入 '+date(i)+' · '+db[id].n)}
function focusPlace(id){let p=db[id];go(0);country=p.c;town=p.t;query=p.n;mapOn=true;render();$('#map').scrollIntoView({block:'center'});markers[id]?.openPopup()}

