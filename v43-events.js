/* Trip-specific market and event calendar. Existing IDs are deliberately retained. */
const eventCheck='2026-12-27';
const eventTypes=['在地市集','國家節慶','限定活動','特色體驗'];
function markEvent(id,type,when,source,rule={},fee='免費入場；購物另計',note=''){
  const p=db[id]; if(!p)return;
  p.event={type,when,source,fee,note,checked:eventCheck,...rule};
  p.link=source||p.link;
}
function newEvent(id,n,en,c,t,q,m,d,type,when,source,rule={},fee='免費入場；消費另計',note='',anchor=null){
  const p=anchor?db[anchor]:null;
  db[id]={id,n,en,c,t,r:t,q,m,d,g:type,img:p?.img||'',sample:p?'場地照片／非活動實況':'',credit:p?.credit||'',xy:null,link:source,info:note};
  if(p&&p.t===t&&p.q===q)db[id].xy=p.xy;
  markEvent(id,type,when,source,rule,fee,note);
}
const market='在地市集',festival='國家節慶',limited='限定活動',experience='特色體驗';
const workdays=[1,2,3,4,5,6], allWeek=[0,1,2,3,4,5,6];
markEvent('d3',market,'週一至五 08:00–18:00；週六 08:00–16:00','https://www.kleinmarkthalle.com/oeffnungszeiten',{week:workdays});
markEvent('d4',market,'週四 10:00–20:00；週六 10:00–17:00','https://www.visitfrankfurt.travel/en/event/producer-market-konstablerwache',{week:[4,6]},'免費入場；食物另計',privateText.eventNotes[0]);
markEvent('d56',experience,'冬季班表 2026/11/2–2027/3/19；Kornmarkt 首班 09:00、末班上行 17:10','https://www.bergbahn-heidelberg.de/en/Timetable/Timetable-funicular-railways-winter/',{week:allWeek},'搭車需購票','可到城堡及王座山；以當日運行狀況為準。');
markEvent('o4_0',experience,'冬季纜車：營運與天候待確認','https://www.schauinslandbahn.de/',{tentative:true},'需購票','出發前查停駛、風雪、能見度；不要把雪景視為保證。');
newEvent('ev_de_cologne','科隆玫瑰星期一嘉年華','Kölner Rosenmontag','德國','科隆','Cologne city centre, Germany',180,'大型街頭嘉年華，沿途花車、樂隊及變裝民眾；須另調整跨國移動與住宿。',festival,'2027/2/8（傳統節日，遊行細節待公布）','https://www.koelnerkarneval.de/',{dates:['2027-02-08'],tentative:true},'街頭免費；看臺另計',privateText.eventNotes[1]);
newEvent('ev_fr_broglie','布羅伊廣場生鮮市集','Marché Broglie','法國','史特拉斯堡',db.f15.q,45,'在地生鮮、起司、熟食與阿爾薩斯小吃。廣場平日亦可散步，但有攤位的時段需查官方公告。',market,'平常市場時段 07:00–13:00；2027 日期待確認','https://www.visit.alsace/en/sit/223012803-broglie-kleber-markets/',{tentative:true},'免費入場','不能將常態廣場開放誤當成市集營業。','f15');
markEvent('f27',market,'室內市場營業日及冬季時段請查當期公告','https://www.marche-couvert-colmar.fr/',{tentative:true});
newEvent('ev_fr_chandeleur','法國聖燭節可麗餅體驗','La Chandeleur','法國','史特拉斯堡','Strasbourg centre, France',45,'2 月 2 日是傳統吃可麗餅的日子；可自行挑選老城的可麗餅店，體驗在地飲食文化，並非固定遊行。',festival,'每年 2/2；店家營業另查','https://www.france.fr/',{dates:['2027-02-02'],tentative:true},'餐飲自費','地點是老城範圍，非官方活動場地。');
markEvent('f72',experience,'冬季自然景觀／滑雪區；雪況、道路及開放待查','https://www.lac-blanc.com/',{tentative:true},'步道視開放；雪場設備另計','山區可能結冰或封路。若下雪，優先確認公共交通或短租可行性。');
markEvent('l8',market,'週三、週六 07:30–14:00','https://www.vdl.lu/en/visiting/leisure-and-recreation/luxembourg-city-markets/markets-luxembourg-city',{week:[3,6]});
newEvent('ev_lu_gare','車站區農夫市集','Garer Maart','盧森堡','盧森堡市',db.l25.q,35,'巴黎廣場的在地市場，可搭電車前往，適合抵達盧森堡當天上午或午餐前逛。',market,'週四 07:30–14:00','https://www.vdl.lu/en/visiting/leisure-and-recreation/luxembourg-city-markets/markets-luxembourg-city',{week:[4]},'免費入場',privateText.eventNotes[2],'l25');
newEvent('ev_lu_carnival','迪基希嘉年華大遊行','Cavalcade Diekirch','盧森堡','迪基希','Aal Seeerei, 5 rue de l’Industrie, Diekirch, Luxembourg',150,'盧森堡大型地方嘉年華，花車、樂隊和變裝隊伍聚集在城鎮。適合自行前往觀看。',festival,'2027/2/7 14:00（官方已公布）','https://www.visitluxembourg.com/event/carnival-parade-diekirch',{dates:['2027-02-07'],time:'14:00'},'費用以主辦方公告為準',privateText.eventNotes[3]);
newEvent('ev_lu_ice','科克爾施艾爾冰場','Kockelscheuer Ice Rink','盧森堡','盧森堡市','42 Rue de Bettembourg, Luxembourg',90,'室內滑冰場，適合冬季下雨時自由體驗，毋須參加導覽。',experience,'週一休；週二至五 12:00 起；週六日 10:00 起，結束時間依星期','https://www.kockelscheuer.com/public',{week:[0,2,3,4,5,6]},'入場及租鞋依官網','假期時段可能變更。');
markEvent('A11',market,'每日；平日建議 09:00–14:00，週末至 15:00','https://www.visit.brussels/en/visitors/venue-details.Flea-market-on-the-Jeu-de-Balle-Square.270993',{week:allWeek});
newEvent('ev_be_vintage','布魯塞爾復古市集','Brussels Vintage Market','比利時','布魯塞爾','Halles Saint-Géry, Brussels, Belgium',60,'古著、黑膠、飾品、收藏、設計商品與美食攤位，搭配現場 DJ。',limited,'2027/2/7 10:00–18:00（官方已公布）','https://www.visit.brussels/en/visitors/agenda/event-detail.Brussels-Vintage-Market.5700028636',{dates:['2027-02-07']},'免費入場','場地依單次官方活動頁 Halles Saint-Géry。');
newEvent('ev_be_aalst','阿爾斯特嘉年華','Aalst Carnaval','比利時','阿爾斯特','Grote Markt, Aalst, Belgium',180,'2/7 大型花車遊行、2/8 洋蔥投擲與週一遊行、2/9 變裝遊行及象徵性閉幕活動。',festival,'2027/2/7–2/9（官方已公布）','https://aalst.be/cultuur-sport-en-vrije-tijd/evenementen-en-activiteiten/evenementen/aalst-carnaval-2027',{dates:['2027-02-07','2027-02-08','2027-02-09']},'街頭活動為主','詳細時刻及交通改道請於出發前查詢。','o21_0');
markEvent('B09',market,'週三 08:00–14:00（食品、花卉）','https://www.visitbruges.be/en/things-to-do/shopping/markets-in-bruges',{week:[3]},'免費入場','只有週三是市集；其他日可照常參觀市集廣場。');
newEvent('ev_be_bruges','布魯日週六綜合市集','’t Zand Market','比利時','布魯日','t Zand, Bruges, Belgium',45,'在大廣場及周邊街道逛地方食品、服飾與雜貨。',market,'週六 08:00–13:30','https://www.visitbruges.be/en/things-to-do/shopping/markets-in-bruges',{week:[6]});
newEvent('ev_be_fish','布魯日魚市暨冬季手作市集','Vismarkt','比利時','布魯日','Vismarkt, Bruges, Belgium',35,'歷史魚市場週三至週六早上有魚貨；冬季另有手作藝術攤位，可與古城步行結合。',market,'魚市週三至六 08:00–13:30；冬季手作每日 10:00–16:00','https://www.visitbruges.be/en/things-to-do/shopping/markets-in-bruges',{week:allWeek});
newEvent('ev_be_gent','根特 Kouter 週末花卉市集','Bloemenmarkt Kouter','比利時','根特','Kouter, Gent, Belgium',35,'週日在古城廣場看在地居民採買花卉與街頭攤位；週六規模較小，不是植物園。',market,'週六、週日 07:00–16:00；週日較完整','https://visit.gent.be/en/calendar/flower-market',{week:[0,6]});
markEvent('L12',market,'週一至六 09:30–17:00；週日休','https://albertcuyp-markt.amsterdam/?lang=en',{week:workdays});
markEvent('E09',market,'週六農夫市集；週一另有不同類型市集','https://www.iamsterdam.com/en/see-and-do/shopping-and-markets/top-markets-in-amsterdam-for-food-and-flowers',{week:[1,6]},'免費入場','週六農夫市集適合品嘗熟食；週一 08:30–14:00 依市府規定。');
markEvent('H04',market,'週一至四、六 10:00–20:00；週五至 21:00；週日 12:00–18:00','https://markthal.nl/en/visit-markthal/',{week:allWeek});
newEvent('ev_nl_waterloo','滑鐵盧廣場跳蚤市場','Waterlooplein Market','荷蘭','阿姆斯特丹','Waterlooplein, Amsterdam, Netherlands',45,'老物件、復古服裝、配件與二手珍藏，適合逛街途中加入。',market,'一般週一至週六；2027 時段出發前再確認','https://waterlooplein.amsterdam/',{week:workdays,tentative:true});
newEvent('ev_nl_dapper','達珀市集','Dappermarkt','荷蘭','阿姆斯特丹','Dapperstraat, Amsterdam, Netherlands',45,'多元文化的街頭市場，從熟食到香料都有，較能體驗居民生活。',market,'週一至週六；攤位時段依公告','https://www.iamsterdam.com/en/see-and-do/shopping-and-markets/top-markets-in-amsterdam-for-food-and-flowers',{week:workdays});
newEvent('ev_nl_carnival','馬斯垂克街頭嘉年華','Mestreechter Vastelaovend','荷蘭','馬斯垂克','Vrijthof, Maastricht, Netherlands',180,'紅黃綠裝飾與街頭樂隊、大型變裝遊行，把古城變成節慶舞台。',festival,'2027/2/7–2/9（市府已公告）','https://www.gemeentemaastricht.nl/en/stad/evenementen/carnaval-2027-maastricht',{dates:['2027-02-07','2027-02-08','2027-02-09']},'街頭活動為主',privateText.eventNotes[4]);
newEvent('ev_nl_ice','阿姆斯特丹戶外滑冰','Jaap Eden IJsbaan','荷蘭','阿姆斯特丹','Jaap Eden IJsbaan, Amsterdam, Netherlands',90,'在 400 公尺戶外冰道體驗荷蘭冬季運動；人工冰場比等待運河天然結冰更可靠。',experience,'雪季 2026/10/10–2027/3/21；公共時段依當日預約','https://www.jaapeden.nl/en/',{week:allWeek},'購票、租鞋另計','不可自行踏上未開放的天然冰面。');

// Follow the operator or city timetable rather than treating every date as open.
markEvent('o4_0',experience,'每日 09:00–17:00；2027/2/15 起春季維修','https://www.schauinslandbahn.de/de/informationen/betriebszeiten',{week:allWeek},'需購票','纜車往返最晚 16:30；實際運行及雪況視天氣。');
markEvent('ev_de_cologne',festival,'2027/2/8 10:00（主辦方已公布）','https://koelnerkarneval.de/session/veranstaltungen/veranstaltung/koelner-rosenmontagszug-2026',{dates:['2027-02-08'],time:'10:00'},'街頭免費；看臺另計',privateText.eventNotes[1]);
markEvent('ev_fr_broglie',market,'週三及週五 07:00–13:00','https://www.strasbourg.eu/lieu/-/entity/sig/2320_MAR_1/marche-broglie',{week:[3,5]});
markEvent('f27',market,'週二至日開放，週一休；週二至四 08:00–18:00，週六至 17:00，週日 10:00–14:00','https://www.marche-couvert-colmar.fr/qui_sommes_nous.html',{week:[0,2,3,4,5,6]},'免費入場','週五及各店家時段請查官網。');
const verifiedPins={
 ev_be_vintage:[50.84797,4.34726], // OSM building W244956000
 ev_be_aalst:[50.93833,4.03889], // Grote Markt, town-centre meeting point
 ev_nl_carnival:[50.849172,5.688419], // Vrijthof, town-centre meeting point
 ev_lu_ice:[49+33/60+34/3600,6+6/60+3/3600], // Luxembourg state registry MCP 657
 ev_nl_waterloo:[52.36833,4.90167], // Waterlooplein
 ev_nl_ice:[52.34861,4.94444] // Jaap Edenbaan
};
for(const [id,xy] of Object.entries(verifiedPins)){db[id].xy=xy;db[id].approx=true;}

function tripISO(i){let d=new Date(state.startDate+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);}
// Date-bound events never appear as verified outside the published dates.
for(const [id,from,to] of [['d56','2026-11-02','2027-03-19'],['ev_nl_ice','2026-10-10','2027-03-21']])if(db[id]?.event)Object.assign(db[id].event,{publishedFrom:from,publishedTo:to});
function eventAvailable(p,i){const e=p.event;if(!e)return true;const day=tripISO(i);return (!e.dates||e.dates.includes(day))&&(p.id==='d56'||(!e.publishedFrom||day>=e.publishedFrom)&&(!e.publishedTo||day<=e.publishedTo))&&(!e.week||e.week.includes(new Date(day+'T12:00:00Z').getUTCDay()));}
function eventStatus(p,i){if(!p.event)return '';const day=tripISO(i);return !eventAvailable(p,i)?'所選日不符合已公布活動日期':(p.event.publishedFrom&&day<p.event.publishedFrom||p.event.publishedTo&&day>p.event.publishedTo)?'此日期班表待確認':p.event.tentative?'日期或營運待確認':'所選日符合公布時程';}

buildPublicRoutes();
