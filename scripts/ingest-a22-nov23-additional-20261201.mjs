import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://didi-dash.simondalmasso44.workers.dev";
const TOKEN = process.env.INGEST_TOKEN;
if (!TOKEN || TOKEN.length < 32) throw new Error("INGEST_TOKEN unavailable in CI.");

const PAYLOAD = {
  trips: [
    { date:"2026-11-23", start:"23:28", amount:5600, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"23:17", amount:4300, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"23:09", amount:3500, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"22:54", amount:5900, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"22:44", amount:2500, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"22:33", amount:3100, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Pone Tu Precio" },
    { date:"2026-11-23", start:"22:15", amount:3200, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Pone Tu Precio" },
    { date:"2026-11-23", start:"22:03", amount:3500, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"21:45", amount:4000, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Pone Tu Precio" },
    { date:"2026-11-23", start:"21:30", amount:4200, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"21:10", amount:4400, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Pone Tu Precio" },
    { date:"2026-11-23", start:"21:04", amount:4700, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" },
    { date:"2026-11-23", start:"20:46", amount:4900, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Pone Tu Precio" },
    { date:"2026-11-23", start:"20:37", amount:3600, km:null, km_source:"unknown", min:0, platform:"didi", source:"didi_history", service_type:"Express" }
  ],
  rewards: [],
  fuel: [],
  sessions: [],
  withdrawals: []
};

const outDir=path.join(process.env.GITHUB_WORKSPACE||process.cwd(),"nov23-additional-14-artifacts");
await mkdir(outDir,{recursive:true});
async function save(name,value){await writeFile(path.join(outDir,name),JSON.stringify(value,null,2)+"\n","utf8");}
const sum=(rows,key)=>rows.reduce((n,row)=>n+Number(row[key]||0),0);
function completeExport(x){
 const keys=["trips","rewards","fuel","sessions","withdrawals"];
 return x && keys.every(k=>Array.isArray(x[k])&&x.truncated?.[k]===false);
}
async function readExport(label){
 const r=await fetch(BASE+"/api/export?_="+Date.now(),{headers:{accept:"application/json","cache-control":"no-cache",pragma:"no-cache"}});
 const body=await r.json().catch(()=>null);
 if(!r.ok||!completeExport(body))throw new Error(label+" export incomplete/failed HTTP "+r.status);
 return body;
}
async function post(dry){
 const r=await fetch(BASE+"/api/ingest"+(dry?"?dry=1":""),{
  method:"POST",
  headers:{authorization:"Bearer "+TOKEN,"content-type":"application/json",accept:"application/json"},
  body:JSON.stringify(PAYLOAD)
 });
 const body=await r.json().catch(()=>null);
 if(!r.ok||body?.ok!==true||body?.dry_run!==dry)throw new Error("Ingest HTTP "+r.status+"; response rejected");
 return {status:r.status,body};
}
function exact(x){
 return x?.trips?.received===14&&x.trips.inserted===14&&x.trips.updated===0&&x.trips.duplicates===0&&x.trips.ambiguous===0&&
  x.received===14&&x.inserted===14&&x.updated===0&&x.duplicates===0&&x.ambiguous===0;
}
assert.equal(PAYLOAD.trips.length,14);
assert.equal(sum(PAYLOAD.trips,"amount"),57400);
assert.equal(new Set(PAYLOAD.trips.map(t=>t.date+"|"+t.start+"|"+t.platform)).size,14);
assert.ok(PAYLOAD.trips.every(t=>t.km===null&&t.km_source==="unknown"&&t.min===0));
const payloadJson=JSON.stringify(PAYLOAD,null,2)+"\n";
await writeFile(path.join(outDir,"payload.json"),payloadJson,"utf8");

const pre=await readExport("PRE");
await save("ledger-pre.json",pre);
assert.equal(pre.trips.length,495,"Trip count changed from reviewed baseline.");
const preDay=pre.trips.filter(t=>t.date==="2026-11-23");
assert.equal(preDay.length,14,"Nov 23 baseline count changed.");
assert.equal(sum(preDay,"amount"),43100,"Nov 23 baseline gross changed.");
const preKeys=new Set(pre.trips.map(t=>t.date+"|"+t.start+"|"+String(t.platform||"").toLowerCase()));
for(const t of PAYLOAD.trips)assert.ok(!preKeys.has(t.date+"|"+t.start+"|"+t.platform),"PRE identity collision "+t.start);

const preview=await post(true);
await save("preview-receipt.json",preview);
if(!exact(preview.body))throw new Error("PREVIEW GATE FAILED; no write executed.");
console.log("PREVIEW PASS: 14 new trips, 0 updated, 0 duplicates, 0 ambiguous; KV unchanged.");

const commit=await post(false);
await save("commit-receipt.json",commit);
if(!exact(commit.body))throw new Error("Commit response differs from approved preview.");

const postLedger=await readExport("POST");
await save("ledger-post.json",postLedger);
assert.equal(postLedger.trips.length,pre.trips.length+14);
const prior=new Map(pre.trips.map(t=>[t.id,t]));
assert.equal(prior.size,pre.trips.length,"Duplicate IDs in PRE.");
for(const row of postLedger.trips){
 if(prior.has(row.id)){
  assert.deepStrictEqual(row,prior.get(row.id),"Pre-existing trip changed.");
  prior.delete(row.id);
 }
}
assert.equal(prior.size,0,"A pre-existing trip is missing.");
for(const collection of ["rewards","fuel","sessions","withdrawals"])
 assert.deepStrictEqual(postLedger[collection],pre[collection],collection+" changed unexpectedly.");

const actualNew=postLedger.trips.filter(t=>t.date==="2026-11-23"&&!preKeys.has(t.date+"|"+t.start+"|"+String(t.platform||"").toLowerCase()));
assert.equal(actualNew.length,14);
const expected=PAYLOAD.trips.map(t=>({date:t.date,start:t.start,amount:t.amount,service_type:t.service_type})).sort((a,b)=>a.start.localeCompare(b.start));
const observed=actualNew.map(t=>({date:t.date,start:t.start,amount:t.amount,service_type:t.service_type})).sort((a,b)=>a.start.localeCompare(b.start));
assert.deepStrictEqual(observed,expected);
assert.ok(actualNew.every(t=>t.km==null&&t.km_source==="unknown"&&Number(t.min)===0));

const postDay=postLedger.trips.filter(t=>t.date==="2026-11-23");
assert.equal(postDay.length,28);
assert.equal(sum(postDay,"amount"),100500);
assert.equal(sum(postLedger.trips,"amount")-sum(pre.trips,"amount"),57400);
assert.equal(sum(postLedger.trips,"amount"),1967166);

console.log("COMMIT PASS: 14 trips inserted.");
console.log("POST RECONCILED: 495 -> 509 trips; Nov 23 14 / ARS 43,100 -> 28 / ARS 100,500; delta ARS 57,400.");
console.log("Rewards, fuel, sessions and withdrawals remain identical to PRE; all five collections complete.");
