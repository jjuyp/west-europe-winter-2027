// Authenticated, allow-listed relay; it cannot fetch arbitrary URLs.
const origin="https://jjuyp.github.io";
const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const cache=new Map<string,{at:number,data:unknown}>();
const rate=new Map<string,{at:number,n:number}>();
const validCoord=(v:number,min:number,max:number)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
const point=(p:unknown):p is [number,number]=>Array.isArray(p)&&p.length===2&&validCoord(p[0],-90,90)&&validCoord(p[1],-180,180);
const dateISO=(s:unknown)=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s));
function target(b:any):string[]{
 if(b?.kind==="weather"&&point(b.point)&&dateISO(b.date)){
  const days=(Date.parse(b.date)-Date.parse(new Date().toISOString().slice(0,10)))/86400000;
  if(days < -1||days>16)throw Error("date outside forecast");
  const [lat,lon]=b.point;
  return ["https://api.open-meteo.com/v1/forecast?"+new URLSearchParams({latitude:String(lat),longitude:String(lon),daily:"temperature_2m_min,temperature_2m_max,snowfall_sum",timezone:"auto",start_date:b.date,end_date:b.date})];
 }
 if(b?.kind==="walking"&&point(b.from)&&point(b.to)){
  if(Math.hypot(b.from[0]-b.to[0],b.from[1]-b.to[1])>1)throw Error("walk too far");
  return ["https://routing.openstreetmap.de/routed-foot/route/v1/driving/"+[b.from,b.to].map(p=>p[1]+","+p[0]).join(";")+"?overview=false"];
 }
 if(b?.kind==="nearby"&&point(b.point)&&Number.isInteger(b.category)&&b.category>=0&&b.category<4){
  const tag=['[amenity=pharmacy]','[amenity=toilets]','[amenity~"^(luggage_locker|left_luggage)$"]','[shop=supermarket]'][b.category];
  const q=encodeURIComponent('[out:json][timeout:12];nwr'+tag+'(around:1500,'+b.point.join(',')+');out center 80;');
  return ["https://overpass-api.de/api/interpreter?data="+q];
 }
 if(b?.kind==="exchange")return ["https://api.frankfurter.dev/v2/rate/EUR/TWD"];
 throw Error("unsupported query");
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return reply({error:"POST required"},405);
 const bearer=req.headers.get("authorization");
 if(!bearer?.startsWith("Bearer "))return reply({error:"login required"},401);
 try{
  const auth=await fetch(Deno.env.get("SUPABASE_URL")+"/auth/v1/user",{headers:{Authorization:bearer,apikey:Deno.env.get("SUPABASE_ANON_KEY")||""},signal:AbortSignal.timeout(5000)});
  if(!auth.ok)return reply({error:"login required"},401);
  const user=await auth.json();if(!user.id)return reply({error:"login required"},401);
  const now=Date.now(),r=rate.get(user.id);
  if(rate.size>1000)rate.clear();
  if(r&&now-r.at<60000){if(r.n>=20)return reply({error:"wait before retry"},429);r.n++}
  else rate.set(user.id,{at:now,n:1});
  if(Number(req.headers.get("content-length")||0)>2048)return reply({error:"request too large"},413);
  const raw=await req.text();if(raw.length>2048)return reply({error:"request too large"},413);
  let urls:string[];try{urls=target(JSON.parse(raw))}catch{return reply({error:"invalid query"},400)}
  const key=urls[0],hit=cache.get(key);
  if(hit&&now-hit.at<900000)return reply({data:hit.data,checkedAt:new Date(hit.at).toISOString(),source:"edge-cache"});
  for(const url of urls)try{
   const resp=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(11000),headers:{Accept:"application/json"}});
   if(!resp.ok)continue;
   const raw=await resp.text();if(raw.length>1000000)continue;
   const data=JSON.parse(raw),at=Date.now();
   if(cache.size>=100)cache.delete(cache.keys().next().value!);
   cache.set(key,{data,at});return reply({data,checkedAt:new Date(at).toISOString(),source:"edge"});
  }catch{}
  return reply({error:"upstream unavailable"},502);
 }catch{return reply({error:"service unavailable"},503)}
});