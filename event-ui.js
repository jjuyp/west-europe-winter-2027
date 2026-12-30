/* The activity view uses the same cards, map, favourites, planner and export. */
let eventDate='';
const activityItems=sites.filter(p=>p.event&&!sites.some(q=>q.id.startsWith('ev_')&&p.id.startsWith('pub')&&q.n===p.n&&q.t===p.t));
function eventBadge(p,i=state.day){if(!p.event)return '';const e=p.event;return `<div class="event-meta"><span class="event-kind">${esc(e.type)}</span><span class="${!eventAvailable(p,i)?'event-off':e.tentative?'event-wait':'event-ok'}">${esc(eventStatus(p,i))}</span><p>${esc(e.when)}</p></div>`;}
function eventDetails(p){const e=p.event;if(!e)return '';return `<section class="activity-detail"><h3>活動資訊</h3><p><b>${esc(e.type)} · ${esc(e.when)}</b></p><p>${esc(e.fee)}</p>${e.note?`<p>${esc(e.note)}</p>`:''}<p class="muted">${e.tentative?'待確認：出發前請核對官網。':'依官方公布活動或常態營業日；異動以主辦方為準。'}　查核日期 ${esc(e.checked)}</p>${link(e.source,'官方活動／市集資訊')}</section>`;}
function allowEvent(p,i){if(!p.event||eventAvailable(p,i))return true;return confirm(`${p.n}：${p.event.when}\n${date(i)} 不符合已知日期。確定仍要加入？（一般廣場參觀或待調整行程可保留）`);}
function eventBrowse(){
  const term=fold(query.trim());
  const result=activityItems.filter(p=>matchesScope(p,state.day)&&(!country||p.c===country)&&(!cat||p.event.type===cat)&&(!query||fold([p.n,p.en,p.t,p.c,p.d,p.event.when].join(' ')).includes(term))&&(!favorite||state.fav.includes(p.id))&&(eventDate===''||eventAvailable(p,+eventDate)));
  const rank=p=>scopeOf(p,state.day)*10+(p.event.dates&&!p.event.tentative?0:p.event.tentative?2:1);
  result.sort((a,b)=>rank(a)-rank(b));
  root.innerHTML=`${heading('MARKETS & EVENTS','市集與節慶','挑選想參加的在地市集、節慶、限定活動與冬季體驗，直接加入原本的每日行程。')}
  <div class="wrap content"><div class="filters"><div class="countries">${['',...countries].map(c=>`<button class="${c===country?'chosen':''}" onclick="country='${c}';render()">${c||'全部國家'}</button>`).join('')}</div>
  <div class="tools"><select aria-label="活動類型" onchange="cat=this.value;render()">${options([['','所有活動'],...eventTypes.map(t=>[t,t])],cat)}</select><select aria-label="活動日期" onchange="eventDate=this.value;if(eventDate!=='')chooseDay(+eventDate);else render()">${options([['','全部旅遊日期'],...state.days.map((d,i)=>[i,date(i)+'　'+d.title])],eventDate)}</select><label class="search">${icon('search')}<input aria-label="搜尋活動" placeholder="城市、活動、日期" value="${esc(query)}" oninput="query=this.value;refreshActivitySearch(event)"></label><button class="outline ${favorite?'chosen':''}" onclick="favorite=!favorite;render()">${icon('heart')} 收藏</button><button class="outline ${mapOn?'chosen':''}" onclick="mapOn=!mapOn;render()">${icon('map')} ${mapOn?'清單':'地圖'}</button></div></div>
  ${scopeControls()}${winter()}<div class="activity-hint"><b>選擇活動日期會同步設定加入日期。</b> ${eventDate===''?'選擇活動日期可篩掉不符合的市集及節慶。':'已依選定日期篩選，待公布項目仍以待確認標示。'} 右側選擇要加入哪一天；活動日期不符會先提醒。</div>
  <div class="layout"><div id="results"><div class="row section"><h2>${esc(country||'五國活動')} ${esc(cat)}</h2><span>${result.length} 項</span></div>${mapOn?'<div id="map"></div><p class="muted" id="mapnote"></p>':''}<div class="grid" data-total="${result.length}">${result.slice(0,limit).map(card).join('')||'<p class="empty">沒有符合的活動，請調整篩選條件。</p>'}</div></div><aside id="rail"></aside></div></div>`;
  if(mapOn)drawMap(result);rail();
}
function refreshActivitySearch(e){const pos=e.target.selectionStart;clearTimeout(typing);typing=setTimeout(()=>{eventBrowse();const el=document.querySelector('input[aria-label="搜尋活動"]');el?.focus();if(el)el.setSelectionRange(pos,pos)},180);}
