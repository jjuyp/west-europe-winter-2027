
'use strict';
const transportKinds={'train':'火車','bus':'巴士／客運','tram':'電車／地鐵','walk':'步行','car':'自駕','ferry':'渡輪','flight':'飛機','other':'其他交通'};
function transportMode(k){return k==='walk'?'walk':k==='car'?'car':'transit'}
function transportValid(x){const t=x.transport;return t==null||x.id==='manual'&&x.m===0&&!!t&&typeof t==='object'&&Object.hasOwn(transportKinds,t.kind)&&[t.from,t.to].every(v=>typeof v==='string'&&v.trim().length>0&&v.length<=200)&&[t.minutes,t.buffer].every(v=>Number.isInteger(v)&&v>=0&&v<=1440)&&t.minutes>0&&t.minutes+t.buffer<=1440}
function transportPoint(q){
 const key=String(q).trim().toLowerCase(),match=Object.values(db).find(p=>[p.n,p.en,p.q].some(v=>String(v||'').trim().toLowerCase()===key));
 return match?{...match,q:match.q||q}:{n:q,q,t:'交通',g:'交通'};
}
function transportPlace(x){let t=x.transport,p=transportPoint(t.to);return {...p,id:undefined,n:x.label,en:transportKinds[t.kind],g:'交通',t:p.t||'交通',d:t.from+' → '+t.to}}
function sameEndpoint(a,b){return a&&b&&String(mapTarget(a)).trim().toLowerCase()===String(mapTarget(b)).trim().toLowerCase()}
function transportRow(x,i,time){
 const t=x.transport,a=transportPoint(t.from),p=transportPlace(x),mode=transportMode(t.kind),leg=t.minutes+t.buffer;
 return {p,x,i,a,start:clock(time),end:clock(time+leg),time:time+leg,mode,leg,road:null,desc:transportKinds[t.kind]+' · 車程 '+t.minutes+' 分＋預留 '+t.buffer+' 分',url:directions(a,p,{walk:'walking',car:'driving',transit:'transit'}[mode])};
}
function transportBox(index=-1){
 const l=day().list,t=index>=0?l[index].transport:null,from=t?.from||'',to=t?.to||'';
 modal(`<div class="pad"><h2>${t?'編輯交通':'加入交通'}</h2><p class="muted">填入實際車站、飯店或景點名稱。當天開始時間為出發時間，車程及等候／轉乘預留均計入時間軸。</p><form onsubmit="event.preventDefault();transportSave(${index})"><label>出發地 A<input required maxlength="200" id="transportFrom" list="transportPlaces" value="${esc(from)}" placeholder="例如 Brussels-Midi, Belgium"></label><label>目的地 B<input required maxlength="200" id="transportTo" list="transportPlaces" value="${esc(to)}" placeholder="例如 Brugge Station, Belgium"></label><datalist id="transportPlaces">${Object.values(db).filter(p=>p.g==='交通'||day().list.some(x=>x.id===p.id)).map(p=>'<option value="'+esc(p.q||p.n)+'">'+esc(p.n)+'</option>').join('')}</datalist><label>交通方式<select id="transportKind">${options(Object.entries(transportKinds),t?.kind||'train')}</select></label><div class="pair"><label>車程（分鐘）<input required type="number" id="transportMins" min="1" max="1440" value="${t?.minutes||60}"></label><label>等候／轉乘預留（分鐘）<input required type="number" id="transportBuffer" min="0" max="1440" value="${t?.buffer??20}"></label></div>${t?'':`<label>插入位置<select id="transportIndex">${options([[0,'當天第一項（出發）'],...l.map((x,i)=>[i+1,'第 '+(i+1)+' 項之後 · '+place(x).n])],0)}</select></label>`}<div class="actions"><button type="button" class="outline" onclick="transportLookup()">查 Google 地圖路線</button><button class="main" type="submit">${t?'儲存交通':'加入行程'}</button></div><p id="transportError" role="alert" class="muted"></p><p class="muted">時間為你輸入的規劃值，並非即時班表。若上一站至出發地 A 仍須移動，請另加一段；可以用上下移動或拖曳調整順序。</p></form></div>`);
}
function transportLookup(){const from=$('#transportFrom').value.trim(),to=$('#transportTo').value.trim();if(!from||!to){$('#transportError').textContent='請先填出發地與目的地';return}let mode=transportMode($('#transportKind').value);window.open(directions(transportPoint(from),transportPoint(to),{walk:'walking',car:'driving',transit:'transit'}[mode]),'_blank','noopener,noreferrer')}
function transportSave(index){
 const t={from:$('#transportFrom').value.trim(),to:$('#transportTo').value.trim(),kind:$('#transportKind').value,minutes:Number($('#transportMins').value),buffer:Number($('#transportBuffer').value)};
 const item={id:'manual',label:transportKinds[t.kind]+'｜'+t.from+' → '+t.to,m:0,mode:transportMode(t.kind),transport:t};
 if(!transportValid(item)){$('#transportError').textContent='請填妥地點與分鐘，總時間不得超過 24 小時。';return}
 let l=day().list,pos=index>=0?index:Number($('#transportIndex').value);if(!Number.isInteger(pos)||pos<0||pos>l.length)return;
 checkpoint();l.splice(pos,index>=0?1:0,item);if(l[pos+1])clearRoute(l[pos+1]);pop.close();refreshPlan();notice('交通已納入當天時間');
}
function transportCard(r,count){let {x,i,start,end,leg,desc,url}=r,t=x.transport;return `<div class="stop transportStop"><span class="idx">${i+1}</span><div><small>${start} – ${end}　·　交通 ${leg} 分</small><button class="stopname" onclick="transportBox(${i})">${esc(transportKinds[t.kind])}　${esc(t.from)} → ${esc(t.to)}</button><p class="muted">${esc(desc)}　${link(url,'查路線')}</p><div class="row controls"><button onclick="transportBox(${i})">編輯交通</button><button onclick="move(${i},-1)" aria-label="上移" ${i===0?'disabled':''}>↑</button><button onclick="move(${i},1)" aria-label="下移" ${i===count-1?'disabled':''}>↓</button><button onclick="transfer(${i})">改日</button><button onclick="removeAt(${i})" aria-label="刪除">${icon('close')}</button></div></div></div>`}
