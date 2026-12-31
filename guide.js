// No itinerary data is published in this file. The verified RPC provides it after sign-in.
const {db,routes,base,old,refs,roads,privateText}=window.__westBootstrap.guide;

// Public additions are shared with member mode; preserve existing private IDs and data.
publicCatalog.forEach((p,i)=>{if(!p.micro)return;let id='pub'+i;if(!db[id])db[id]={...p,id,r:p.t,link:p.source||'',m:p.m||15,xy:p.xy||null,approx:!!p.approx}});
