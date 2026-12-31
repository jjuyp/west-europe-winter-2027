function book(){return handbook();
 root.innerHTML=heading('FIELD NOTES　/　2027','旅行手帖','住宿區域、城鎮散步與最初的交通規劃。這裡保留舊版手帖供比對，實際安排請看「我的行程」。')+`<div class="wrap content book"><h2>五個住宿據點</h2>
 ${old.H.map(([range,n,q,d])=>`<div class="stay"><b>${n}</b><span>${range}</span><div>${esc(d)}　${link(gm({q}),'看位置')}</div></div>`).join('')}<p class="muted">${esc(privateText.bookNote)}</p>
 <h2>22 個目的地</h2><div class="grid idea">${old.C.map((c,i)=>`<button class="card body" onclick="cityBox(${i})"><div class="photo"><img src="old/photos/${i}.webp" loading="lazy" decoding="async" alt="${c.photo[0][1]}"><span>${c.ct}</span></div><div class="copy"><h3>${c.name}</h3><p>${c.title}</p></div></button>`).join('')}</div>
 <h2>原版逐日交通與備案</h2><p>這是早期方案，時刻與活動可能有變動。比荷段先後次序與目前草稿不同，請依實際出發日期重新查票。</p>
 ${old.D.map((d,i)=>`<details><summary>${date(i)}　${d.name}</summary>${d.steps.map(([t,v,n])=>`<div class="stay"><b>${t}</b><small>${v}</small><span>${esc(n)}</span></div>`).join('')}<p>${esc(d.note)}</p><p>備案　${esc(d.alt)}</p><div class="actions">${d.refs.map(k=>old.S[k]?link(old.S[k][1],old.S[k][0]):'').join('')}</div></details>`).join('')}<button class="outline wide" onclick="sources()">所有交通與資料來源</button></div>`
}
function cityBox(i){let c=old.C[i]
 modal(`<div class="pad"><small>${c.ct}　/　${c.en}</small><h2>${c.name}</h2><p>${c.title}</p><div class="two">${c.photo.slice(1).map(([k,n])=>`<div><img src="old/photos/${k}.webp" style="width:100%;height:110px;object-fit:cover" alt="${esc(n)}"><small>${link(old.P[k][0],n)} ${esc(old.P[k].slice(1,3).join(' '))}</small></div>`).join('')}</div><p><b>${esc(c.dish[0])}</b>　${esc(c.dish[1])}<br>${esc(c.dish[2])}</p>
 <h3>住宿與交通</h3>${[0,2,4].map(j=>`<p><b>${esc(c.stay[j])}</b>　${esc(c.stay[j+1])}</p>`).join('')}
 <button class="main wide" onclick="routeBox(${32+i})">套用原版散步路線 →</button>
 ${c.p.map(([name,e,d,q,g],j)=>`<div class="near"><button onclick="detail('${c.ids[j]}')"><b>${esc(name)}</b>　${esc(e)}<br>${esc(d)}</button>${link(gm({q}),'地圖')}</div>`).join('')}</div>`)
}
function sources(){
 modal(`<div class="pad"><small>交通與資料來源</small><h2>行前再確認</h2>
 <p>原始資料來自德國冬旅、阿爾薩斯與盧森堡 Atlas、五國旅行手帖及比荷冬季選集。資料彙整於 2026 年 12 月。商家與照片來源可點入各卡查看，部分照片為區域或料理示意。封面沿用五國手帖冬景。</p>
 <p>地圖使用 Leaflet 與 OpenStreetMap。圖釘供比較位置，勿以約略座標找入口。盧森堡部分步行或自駕段使用原有道路資料，其餘用直線距離推估。無座標時同城暫抓 15 分、跨城 45 分，請填入實際交通與等候時間。</p>
 <p>直達巴士優先，火車次之。車次與票價以業者為準。跨境及有行李時加長轉乘。KKday 為商品參考，未訂購。</p>
 <h3>查班次、活動與票務</h3><div class="actions">${[...refs,...Object.values(old.S)].map(([n,u])=>link(u,n)).join('')}</div>
 <h3>手帖照片授權</h3>${old.P.map(([u,n,lic,v],i)=>`<p>${link(u,'相片 '+(i+1))}　${esc(n)}　${link(v,lic)||esc(lic)}</p>`).join('')}</div>`)
}
function exportsBox(){if(!window.__westMember)return memberEntry();
 modal(`<div class="pad"><small>EXPORT　/　2027</small><h2>匯出行程</h2><p>包含所有日期、住宿、交通備註與各站停留時間。</p>
 <button class="main wide" onclick="report(false)">下載行程手冊 HTML ↓</button><button class="wide outline" id="photobook" onclick="withPhotos()">下載含照片的 HTML</button><button class="wide outline" onclick="report(true)">列印或儲存 PDF</button><button class="wide outline" onclick="csv()">Excel 可讀的 CSV ↓</button>
 <h3>跨裝置備份</h3><p>會員行程儲存在雲端。換手機或清除瀏覽資料前先下載 JSON，再到另一台裝置開本站匯入，即可接著編輯。</p>
 <div class="actions"><button class="outline" onclick="download('冬行西歐_規劃備份.json',JSON.stringify(state,null,2),'application/json')">下載 JSON ↓</button><button class="outline" onclick="$('#file').click()">匯入備份 ↑</button></div></div>`)
}
function download(name,txt,type){if(!window.__westMember)return memberEntry();let url=URL.createObjectURL(new Blob([txt],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),25000)}
$('#file').onchange=async e=>{if(!window.__westMember){e.target.value='';return memberEntry()}let file=e.target.files[0];if(!file)return;try{let obj=JSON.parse(await file.text());if(!valid(obj)||!safeTrip(obj))throw Error();if(confirm('以備份取代目前的行程和收藏？')){checkpoint();state=obj;save();go(3);notice('已匯入備份')}}catch{notice('檔案格式不符，原行程已保留')}e.target.value=''}
function csv(){if(!window.__westMember)return memberEntry();
 let table=[['日期','每日行程','住宿','備註','抵達','離開','城鎮','名稱','原名或料理','停留分鐘','移動方式','移動分鐘','估算依據','位置','前段路線','介紹','活動類型','活動時間','日期符合','活動來源','當日主要交通及預算']]
 state.days.forEach((d,i)=>{let dayData=[tripISO(i),d.title,d.night,d.note],r=rows(d);if(!r.length)table.push([...dayData,...Array(16).fill(''),travelLine5(d)]);for(let x of r)table.push([...dayData,x.start,x.end,x.p.t,x.p.n,x.p.en,x.x.m,x.x.transport?transportKinds[x.x.transport.kind]:x.i?modes[x.mode]:'',x.leg,x.desc,gm(x.p),x.url,x.p.d||'',x.p.event?.type||'',x.p.event?.when||'',eventStatus(x.p,i),x.p.event?.source||'',x.i?'':travelLine5(d)])})
 download('冬行西歐_每日行程.csv','\ufeff'+table.map(r=>r.map(t=>'"'+String(t).replace(/^(\s*[=+\-@])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
async function withPhotos(){if(!window.__westMember)return memberEntry();
 let btn=$('#photobook');btn.disabled=true
 let images={},srcs=[...new Set(state.days.flatMap(d=>d.list.map(x=>place(x).img).filter(Boolean)))]
 try{
  for(let i=0;i<srcs.length;i+=6){
   btn.textContent='整理照片 '+i+' / '+srcs.length
   await Promise.allSettled(srcs.slice(i,i+6).map(async src=>{let resp=await fetch(src);if(!resp.ok)throw Error();let b=await resp.blob()
    images[src]=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})
   }))
  }
  report(false,images);btn.textContent=Object.keys(images).length===srcs.length?'再次下載含照片手冊':'已下載；部分照片未能載入'
 }catch{btn.textContent='照片未載入，請重試或下載文字版'}finally{btn.disabled=false}
}
function report(print,images=null){if(!window.__westMember)return memberEntry();
 let body=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>冬行西歐｜每日行程</title><style>body{max-width:840px;margin:auto;padding:22px;font:16px/1.7 system-ui;color:#173b35}a{color:#126457}h2{border-bottom:2px solid;padding-bottom:8px}article{border-bottom:1px solid #ddd;padding:12px 0;break-inside:avoid}p{white-space:pre-wrap;margin:6px 0}small{color:#52615f}section{margin:40px 0} @media print{section{break-before:page}section:first-of-type{break-before:auto}body{font-size:11pt;padding:0}button{display:none}h1{margin:0}}</style><h1>冬行西歐</h1><small>${tripISO(0)} — ${tripISO(state.days.length-1)}　／　當地時間。站間交通為估算，依班表及現場調整。</small><p><button onclick="window.print()">列印 / 存成 PDF</button></p>${state.days.map((d,i)=>`<section><h2>${date(i)}　${esc(d.title)}</h2><b>住宿　${esc(d.night)}</b><p>${esc(d.note)}</p>${dayNotes(d,i)}${manualExtra(d,i)}${rows(d).map(r=>`<article style="display:flow-root">${images&&images[r.p.img]?`<figure style="margin:0 12px 0 0;float:left;max-width:32%"><img src="${images[r.p.img]}" style="width:145px;max-width:100%" alt=""><figcaption style="font-size:10px">${link(r.p.credit,r.p.sample||'照片來源')} ${esc(r.p.by)} ${r.p.licenseURL?link(r.p.licenseURL,r.p.lic||'授權'):esc(r.p.lic||'')}</figcaption></figure>`:''}${(r.i||r.x.transport)?`<small>${r.x.transport?'交通':'前段'} ${r.x.transport?transportKinds[r.x.transport.kind]:modes[r.mode]} ${r.leg} 分 · ${esc(r.desc)}　${link(r.url,'路線')}</small><br>`:''}<b>${r.start} – ${r.end}　${esc(r.p.n)}</b>　${r.x.transport?r.leg:r.x.m} 分　${link(gm(r.p),'地圖')}<br>${esc(r.p.t)} · ${esc(r.p.en)}<p>${esc(r.p.d)}</p>${r.p.event?`<p><b>${esc(r.p.event.type)}：</b>${esc(r.p.event.when)} · ${esc(eventStatus(r.p,i))}　${link(r.p.event.source,'官方資訊')}</p>`:''}</article>`).join('')}</section>`).join('')}</html>`
 if(!print)return download(images?'冬行西歐_照片手冊.html':'冬行西歐_每日手冊.html',body,'text/html;charset=utf-8')
 let f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%;width:850px;height:100vh';f.onload=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};f.srcdoc=body;document.body.append(f)
}
render()

