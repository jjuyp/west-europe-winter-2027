'use strict';
const transportKinds={train:'火車',bus:'巴士／客運',tram:'電車／地鐵',walk:'步行',car:'自駕',ferry:'渡輪',flight:'飛機',other:'其他交通'};
const stationSpecs=[
 ['布魯塞爾南站','Brussel-Zuid/Bruxelles-Midi','BE.NMBS.008814001',50.835707,4.336531,'布魯塞爾','Belgium'],
 ['布魯塞爾中央站','Brussel-Centraal/Bruxelles-Central','BE.NMBS.008813003',50.845658,4.356801,'布魯塞爾','Belgium'],
 ['布魯塞爾北站','Brussel-Noord/Bruxelles-Nord','BE.NMBS.008812005',50.859663,4.360846,'布魯塞爾','Belgium'],
 ['布魯日車站','Brugge','BE.NMBS.008891009',51.197226,3.216726,'布魯日','Belgium'],
 ['根特聖彼得站','Gent-Sint-Pieters','BE.NMBS.008892007',51.035896,3.710675,'根特','Belgium'],
 ['安特衛普中央站','Antwerpen-Centraal','BE.NMBS.008821006',51.2172,4.421101,'安特衛普','Belgium'],
 ['魯汶車站','Leuven','BE.NMBS.008833001',50.88228,4.715866,'魯汶','Belgium'],
 ['梅赫倫車站','Mechelen','BE.NMBS.008822004',51.017648,4.482785,'梅赫倫','Belgium'],
 ['奧斯坦德車站','Oostende','BE.NMBS.008891702',51.228212,2.925809,'奧斯坦德','Belgium'],
 ['列日車站','Liège-Guillemins','BE.NMBS.008841004',50.62455,5.566695,'列日','Belgium'],
 ['那慕爾車站','Namur','BE.NMBS.008863008',50.468794,4.86222,'那慕爾','Belgium'],
 ['阿爾隆車站','Arlon','BE.NMBS.008866001',49.68053,5.809971,'阿爾隆','Belgium']
];
const transportStations=stationSpecs.map(([n,en,railId,lat,lon,t,nation])=>({n,en,railId,q:en+' Station, '+nation,xy:[lat,lon],t,g:'交通',c:'比利時'}));
const intercityNames=[
 ['法蘭克福中央站','Frankfurt (Main) Hbf, Germany'],['法蘭克福機場','Frankfurt Airport, Germany'],['羅滕堡車站','Rothenburg ob der Tauber Bahnhof, Germany'],['海德堡中央站','Heidelberg Hauptbahnhof, Germany'],['史特拉斯堡車站','Gare de Strasbourg, France'],['科爾馬車站','Gare de Colmar, France'],['盧森堡中央站','Gare de Luxembourg, Luxembourg'],['維安登巴士站','Vianden, Gare, Luxembourg'],['鹿特丹中央站','Rotterdam Centraal, Netherlands'],['阿姆斯特丹中央站','Amsterdam Centraal, Netherlands'],['史基浦機場','Schiphol Airport, Netherlands']
];
const transportProviders=[['FlixBus','https://www.flixbus.com/'],['德國 DB','https://int.bahn.de/en'],['法國 SNCF','https://www.sncf-connect.com/en-en/'],['比利時 SNCB','https://www.belgiantrain.be/en'],['荷蘭 NS','https://www.ns.nl/en'],['NS International','https://www.nsinternational.com/en'],['盧森堡 Mobiliteit','https://www.mobiliteit.lu/en/'],['盧森堡 CFL','https://www.cfl.lu/en-gb']];
function transportMode(k){return k==='walk'?'walk':k==='car'?'car':'transit'}
function transportValid(x){
 const t=x.transport;
 return t==null||x.id==='manual'&&x.m===0&&!!t&&typeof t==='object'&&Object.hasOwn(transportKinds,t.kind)&&[t.from,t.to].every(v=>typeof v==='string'&&v.trim().length>0&&v.length<=200)&&[t.minutes,t.buffer].every(v=>Number.isInteger(v)&&v>=0&&v<=1440)&&t.minutes>0&&t.minutes+t.buffer<=1440&&(t.schedule==null||typeof t.schedule==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(t.schedule.date)&&Number.isInteger(t.schedule.depart)&&t.schedule.depart>=0&&t.schedule.depart<1440&&[t.schedule.train,t.schedule.source].every(v=>typeof v==='string'&&v.length<=160)&&Number.isInteger(t.schedule.transfers)&&t.schedule.transfers>=0&&t.schedule.transfers<=1);
}
function transportKey(v){return String(v||'').trim().toLowerCase()}
function transportPoint(q){
 const key=transportKey(q),match=transportStations.find(p=>[p.n,p.en,p.q,p.railId].some(v=>transportKey(v)===key))||Object.values(db).find(p=>[p.n,p.en,p.q].some(v=>transportKey(v)===key));
 return match?{...match,q:match.q||q}:{n:q,q,t:'交通',g:'交通'};
}
function transportPlace(x){let t=x.transport,p=transportPoint(t.to);return {...p,id:undefined,n:x.label,en:transportKinds[t.kind],g:'交通',t:p.t||'交通',d:t.from+' → '+t.to}}
function sameEndpoint(a,b){return !!(a&&b&&((transportKey(a.q)&&transportKey(a.q)===transportKey(b.q))||(transportKey(mapTarget(a))&&transportKey(mapTarget(a))===transportKey(mapTarget(b)))||(a.xy&&b.xy&&Math.abs(a.xy[0]-b.xy[0])<0.00005&&Math.abs(a.xy[1]-b.xy[1])<0.00005)))}
function transportDayISO(d=day()){
 let i=state.days.indexOf(d);if(i<0)i=state.day;
 if(typeof tripISO==='function')return tripISO(i);
 const m=String(date(i)).match(/(\d{1,2})\/(\d{1,2})/);
 return m?'2027-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'):'';
}
function transportRow(x,i,time,d=day(),prev=null){
 const t=x.transport,a=transportPoint(t.from),p=transportPlace(x),mode=transportMode(t.kind);
 let leg=t.minutes+t.buffer,conflict='',board=time+t.buffer,waiting=t.buffer,dayISO=transportDayISO(d);
 let gap=prev&&!sameEndpoint(prev,a)?'上一站與出發地可能不同，請確認或補一段交通。':'';
 if(t.schedule){
  if(t.schedule.date!==dayISO)conflict='班次日期不同，須重新查詢；目前只保留原車程估算。';
  else if(t.schedule.depart<time+t.buffer)conflict='無法在預留時間內趕上 '+clock(t.schedule.depart)+' 班次；請改班或提前出發。';
  else {board=t.schedule.depart;waiting=board-time;leg=waiting+t.minutes}
 }
 let desc=transportKinds[t.kind]+' · 車程 '+t.minutes+' 分＋'+(t.schedule&&!conflict?'候車／預留 '+waiting:'預留 '+t.buffer)+' 分'+(t.schedule?' · '+t.schedule.train+' · '+clock(t.schedule.depart):'')+(conflict?' · '+conflict:'')+(gap?' · '+gap:'');
 return {p,x,i,a,start:clock(time),end:clock(time+leg),time:time+leg,mode,leg,road:null,desc,conflict,gap,board,waiting,url:directions(a,p,{walk:'walking',car:'driving',transit:'transit'}[mode])};
}
let selectedSchedule=null,transportRequest=0,transportResults=[];
function transportLocations(){
 return [...transportStations.map(p=>[p.q,p.n]),...intercityNames.map(([n,q])=>[q,n]),...Object.values(db).filter(p=>p.g==='交通'||day().list.some(x=>x.id===p.id)).map(p=>[p.q||p.n,p.n])].map(([q,n])=>'<option value="'+esc(q)+'">'+esc(n)+'</option>').join('');
}
function transportBox(index=-1,insertAt=0){
 const l=day().list,t=index>=0?l[index].transport:null,pos=index>=0?index:Math.min(l.length,Math.max(0,insertAt));
 selectedSchedule=t?.schedule?{...t.schedule}:null;transportResults=[];transportRequest++;
 const prev=pos?place(l[pos-1]):null,next=l[pos+(t?1:0)]?place(l[pos+(t?1:0)]):null;
 const from=t?.from||prev?.q||'',to=t?.to||next?.q||'',defaultDate=transportDayISO(),time=pos?rows(day())[pos-1]?.end?.slice(-5):day().start;
 modal(`<div class="pad transportEditor"><h2>${t?'編輯交通':'加入交通'}</h2><p class="muted">將交通、候車與轉乘時間排入當日。可直接選擇車站或景點，也可手動填地名。</p><form onsubmit="event.preventDefault();transportSave(${index})"><label>出發地 A<input required maxlength="200" id="transportFrom" list="transportPlaces" value="${esc(from)}" placeholder="例如 布魯塞爾南站"></label><label>目的地 B<input required maxlength="200" id="transportTo" list="transportPlaces" value="${esc(to)}" placeholder="例如 布魯日車站"></label><datalist id="transportPlaces">${transportLocations()}</datalist><div class="actions"><button type="button" class="outline" onclick="transportSwap()">交換 A／B</button><button type="button" class="outline" onclick="transportLookup()">Google 地圖</button></div><label>交通方式<select id="transportKind">${options(Object.entries(transportKinds),t?.kind||'train')}</select></label><div class="pair"><label>查詢日期<input id="transportDate" type="date" value="${esc(defaultDate)}" required></label><label>最早上車時間<input id="transportTime" type="time" value="${esc(time||day().start)}" required></label></div><div class="actions"><button type="button" class="main" onclick="transportQuery()">查班次／道路時間</button><button type="button" class="outline" onclick="transportOfficial()">官方交通查詢</button></div><div id="transportResult" aria-live="polite"></div><p class="muted" id="transportSelection">${selectedSchedule?esc(selectedSchedule.train+' · '+selectedSchedule.date+' '+clock(selectedSchedule.depart)):'尚未指定班次，可手動輸入車程。'}</p><div class="pair"><label>車程（分鐘）<input required type="number" id="transportMins" min="1" max="1440" value="${t?.minutes||60}"></label><label>上車／轉乘預留（分鐘）<input required type="number" id="transportBuffer" min="0" max="1440" value="${t?.buffer??20}"></label></div>${t?'':`<label>插入位置<select id="transportIndex">${options([[0,'當天第一項（出發）'],...l.map((x,i)=>[i+1,'第 '+(i+1)+' 項之後 · '+place(x).n])],pos)}</select></label>`}<label class="transportCheck"><input type="checkbox" id="transportAlign"> 若為當天第一段已選班次，將開始時間調整為上車前預留時間</label><div class="actions"><button class="main" type="submit">${t?'儲存交通':'加入行程'}</button></div><p id="transportError" role="alert" class="muted"></p><p class="muted">比利時火車由 iRail 查班表；其他國家或巴士請使用官方連結。步行與自駕可查道路估算。跨城班次出發前再次核對。</p></form></div>`);
 for(const id of ['transportFrom','transportTo','transportKind','transportDate','transportTime','transportMins'])$('#'+id).addEventListener('change',transportClear);
}
function transportClear(){selectedSchedule=null;transportResults=[];transportRequest++;const r=$('#transportResult');if(r)r.innerHTML='';const s=$('#transportSelection');if(s)s.textContent='尚未指定班次，可手動輸入車程。'}
function transportSwap(){let a=$('#transportFrom'),b=$('#transportTo'),v=a.value;a.value=b.value;b.value=v;transportClear()}
function transportLookup(){const from=$('#transportFrom').value.trim(),to=$('#transportTo').value.trim();if(!from||!to){$('#transportError').textContent='請先填出發地與目的地';return}let mode=transportMode($('#transportKind').value);window.open(directions(transportPoint(from),transportPoint(to),{walk:'walking',car:'driving',transit:'transit'}[mode]),'_blank','noopener,noreferrer')}
function transportOfficial(){let el=$('#transportResult');el.innerHTML='<div class="transportOptions"><b>官方班表與訂票</b><p class="muted">請使用當天日期和時間查詢，確認直達車或轉乘時間後，填回車程。</p>'+transportProviders.map(([n,u])=>link(u,n)).join(' · ')+'</div>'}
async function transportFetch(url){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{let r=await fetch(url,{signal:controller.signal,credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(timer)}}
function belgiumTime(epoch){const dt=new Date(Number(epoch)*1000);if(!Number.isFinite(dt.getTime()))return null;const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(dt);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,minute:+p.hour*60+ +p.minute}}
function parseRail(data,dateISO,earliest){
 return (Array.isArray(data.connection)?data.connection:[]).map(c=>{
 let dep=belgiumTime(c.departure?.time),arr=belgiumTime(c.arrival?.time),minutes=Math.ceil(Number(c.duration)/60),via=c.vias?.via||[],transfers=Number(c.vias?.number||via.length||0);
 if(!dep||!arr||dep.date!==dateISO||dep.minute<earliest||!Number.isInteger(minutes)||minutes<=0||minutes>1440||!Number.isInteger(transfers)||transfers>1||transfers<0||String(c.departure?.canceled)==='1'||String(c.arrival?.canceled)==='1')return null;
 if(via.some(v=>String(v.departure?.canceled)==='1'||String(v.arrival?.canceled)==='1'))return null;
 const transferMin=via.length?Math.floor(Number(via[0].timeBetween)/60):null;
 if(transfers&&Number.isFinite(transferMin)&&transferMin<15)return null;
 const train=String(c.departure?.vehicleinfo?.shortname||c.departure?.vehicle||'火車').slice(0,55);
 return {date:dep.date,depart:dep.minute,arrival:arr.minute,arrivalDate:arr.date,minutes,transfers,transferMin,train,source:'iRail',platform:String(c.departure?.platform||'?').slice(0,12),station:String(via[0]?.station||'').slice(0,100)}
 }).filter(Boolean).sort((a,b)=>a.transfers-b.transfers||Number((a.transferMin??20)<20)-Number((b.transferMin??20)<20)||a.depart-b.depart).slice(0,6);
}
async function transportQuery(){
 const run=++transportRequest,output=$('#transportResult'),a=transportPoint($('#transportFrom').value),b=transportPoint($('#transportTo').value),kind=$('#transportKind').value,d=$('#transportDate').value,time=$('#transportTime').value;
 selectedSchedule=null;transportResults=[];$('#transportSelection').textContent='尚未指定班次，可手動輸入車程。';
 if(!a.q.trim()||!b.q.trim()||!d||!time){output.textContent='請先填妥出發地、目的地、日期與時間。';return}
 if(sameEndpoint(a,b)){output.textContent='出發地和目的地相同。';return}
 output.textContent='查詢中…';
 try{
  if(kind==='train'&&a.railId&&b.railId){
   const q=new URLSearchParams({from:a.railId,to:b.railId,date:d.slice(8,10)+d.slice(5,7)+d.slice(2,4),time:time.replace(':',''),timesel:'depart',format:'json',lang:'en',results:'6'});
   const data=await transportFetch('https://api.irail.be/v1/connections?'+q);
   if(run!==transportRequest||!output.isConnected)return;
   transportResults=parseRail(data,d,num(time));
   if(!transportResults.length){output.textContent='未找到符合直達／最多一次轉乘的可用班次，請改時間或查官方班表。';return}
   output.innerHTML='<div class="transportOptions"><b>iRail 班表（直達優先、最多一轉（排除已知少於 15 分的轉乘））</b>'+transportResults.map((r,i)=>`<div class="transportOption"><div><strong>${clock(r.depart)} → ${r.arrivalDate!==r.date?'次日 ':''}${clock(r.arrival)}</strong><small>${esc(r.train)} · ${r.minutes} 分 · ${r.transfers?'轉乘 1 次':'直達'}${r.transfers?' · '+esc(r.station)+(Number.isFinite(r.transferMin)?' · 轉乘 '+r.transferMin+' 分'+(r.transferMin<20?'（偏短）':''):' · 轉乘時間待核對'):''}</small></div><button type="button" class="outline" onclick="transportChoose(${i})">採用</button></div>`).join('')+'<p class="muted">時刻來自 iRail 所提供之 SNCB 班表，並非訂位或營運保證。'+link('https://www.belgiantrain.be/en','SNCB 官方核對')+'</p></div>';
  }else if((kind==='walk'||kind==='car')&&a.xy&&b.xy){
   const profile=kind==='walk'?'foot':'car',xy=p=>[p.xy[1],p.xy[0]].join(',');
   const data=await transportFetch('https://routing.openstreetmap.de/routed-'+profile+'/route/v1/driving/'+xy(a)+';'+xy(b)+'?overview=false');
   if(run!==transportRequest||!output.isConnected)return;
   const r=data.routes?.[0];if(!r||!Number.isFinite(r.duration)||!Number.isFinite(r.distance))throw Error('No route');
   const mins=Math.max(1,Math.ceil(r.duration/60));if(mins>1440)throw Error('Route too long');
   transportResults=[{minutes:mins,source:'OpenStreetMap 道路估算'}];
   output.innerHTML='<div class="transportOption"><div><strong>'+mins+' 分 · '+(r.distance/1000).toFixed(1)+' km</strong><small>OSM 道路估算，未含天候及停車。</small></div><button type="button" class="outline" onclick="transportChoose(0)">採用</button></div>';
  }else{transportOfficial();output.insertAdjacentHTML('afterbegin','<p class="muted">此交通方式或地點尚無可用的站內查詢；請用官方班表或地圖。比利時火車須選擇清單內的車站；步行及自駕須有已知地圖座標。</p>')}
 }catch(e){if(run!==transportRequest||!output.isConnected)return;transportOfficial();output.insertAdjacentHTML('afterbegin','<p class="transportWarning">查詢暫無結果或服務未回應。請以官方班表核對，或手動輸入。</p>')}
}
function transportChoose(i){const r=transportResults[i];if(!r)return;$('#transportMins').value=r.minutes;if(r.date){selectedSchedule={date:r.date,depart:r.depart,train:r.train,source:r.source,transfers:r.transfers};$('#transportSelection').textContent=r.date+' · '+clock(r.depart)+' · '+r.train+' · '+(r.transfers?'轉乘 1 次':'直達')+'（已選班次）'}else{$('#transportSelection').textContent=r.source+' · '+r.minutes+' 分（已套用估值）'}}
function transportSave(index){
 const t={from:$('#transportFrom').value.trim(),to:$('#transportTo').value.trim(),kind:$('#transportKind').value,minutes:Number($('#transportMins').value),buffer:Number($('#transportBuffer').value),...(selectedSchedule?{schedule:{...selectedSchedule}}:{})};
 const item={id:'manual',label:transportKinds[t.kind]+'｜'+t.from+' → '+t.to,m:0,mode:transportMode(t.kind),transport:t};
 if(!transportValid(item)||sameEndpoint(transportPoint(t.from),transportPoint(t.to))){$('#transportError').textContent='請填妥不同地點和有效分鐘，合計不得超過 24 小時。';return}
 let l=day().list,pos=index>=0?index:Number($('#transportIndex').value);if(!Number.isInteger(pos)||pos<0||pos>l.length)return;
 if(t.schedule&&t.schedule.date!==transportDayISO()){$('#transportError').textContent='所選班次日期與當天不同，請重新查詢。';return}
 checkpoint();l.splice(pos,index>=0?1:0,item);if(pos===0&&t.schedule&&$('#transportAlign').checked&&t.schedule.depart>=t.buffer)day().start=clock(t.schedule.depart-t.buffer);if(l[pos+1])clearRoute(l[pos+1]);transportRequest++;pop.close();refreshPlan();notice('交通已納入當天時間');
}
function transportCard(r,count){let {x,i,start,end,leg,desc,url}=r,t=x.transport;return `<div class="stop transportStop"><span class="idx">${i+1}</span><div><small>${start} – ${end}　·　交通 ${leg} 分</small><button class="stopname" onclick="transportBox(${i})">${esc(transportKinds[t.kind])}　${esc(t.from)} → ${esc(t.to)}</button><p class="muted">${esc(desc)}　${link(url,'查路線')}</p>${r.conflict?'<p class="transportWarning">⚠ '+esc(r.conflict)+'</p>':''}${r.gap?'<p class="transportWarning">'+esc(r.gap)+'</p>':''}<div class="row controls"><button onclick="transportBox(${i})">編輯交通</button><button onclick="move(${i},-1)" aria-label="上移" ${i===0?'disabled':''}>↑</button><button onclick="move(${i},1)" aria-label="下移" ${i===count-1?'disabled':''}>↓</button><button onclick="transfer(${i})">改日</button><button onclick="removeAt(${i})" aria-label="刪除">${icon('close')}</button></div></div></div>`}
