import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../src/worker.js';
import {canonical,hmac} from '../src/payos.js';
import {HEALTH_IDS,healthEvent} from '../src/health.js';
const base='https://mocduong.tranhamypr.workers.dev';
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
 const DB={prepare(query){const stmt=sql.prepare(query);let a=[];return {bind(...v){a=v;return this},async first(){return stmt.get(...a)??null},async all(){return {results:stmt.all(...a)}},async run(){return {meta:{changes:Number(stmt.run(...a).changes)}}}}}};
 const data=new Map(),MEDIA={async put(k,v){data.set(k,v)},async get(k){return data.has(k)?{text:async()=>data.get(k)}:null},async head(k){return data.has(k)?{}:null},async delete(k){data.delete(k)}};
 const prefix='snapshots/test/';const BACKUP={async list(){return {objects:[{key:prefix+'manifest.json',uploaded:new Date()}],truncated:false}},async get(){return {text:async()=>JSON.stringify({version:1,files:[]})}},async head(){return {}}};
 const env={DB,MEDIA,BACKUP,ASSETS:{async fetch(r){try{return new Response(readFileSync(new URL('../public'+new URL(r.url).pathname,import.meta.url),'utf8'))}catch{return new Response('',{status:404})}}},ADMIN_PASSWORD:'test-password-123456',AFF_TOKEN:'test-aff-secret',GOOGLE_CLIENT_ID:'test-client',GOOGLE_CLIENT_SECRET:'test-google-secret',PAYOS_CLIENT_ID:'test-pay-client',PAYOS_API_KEY:'test-pay-api',PAYOS_CHECKSUM_KEY:'test-pay-check'};
 const api=async(path,method='GET',body,cookie,origin=base)=>{const r=await worker.fetch(new Request(base+path,{method,headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)}),env);return {status:r.status,cookie:r.headers.get('Set-Cookie')?.split(';')[0],data:await r.json()}};
 return {sql,env,api,data};
}
test('Health: admin-only, real probes, no secrets or order mutations, partial history, failure states',async()=>{
 const {sql,env,api,data}=fixture();const old=globalThis.fetch;let calls=0;
 globalThis.fetch=async(u,init)=>{calls++;assert.equal(init?.method||'GET','GET');if(String(u).includes('accounts.google.com'))return Response.json({issuer:'https://accounts.google.com',token_endpoint:'https://oauth2.googleapis.com/token'});assert.equal(String(u),'https://api-merchant.payos.vn/v2/payment-requests/123');const d={id:'link-123',orderCode:123,amount:9000};return Response.json({code:'00',data:d,signature:await hmac(env.PAYOS_CHECKSUM_KEY,canonical(d))})};
 try{
 assert.equal((await api('/api/admin/health')).status,401);
 const member=await api('/api/member/register','POST',{username:'membertest',password:'local-password-123'});
 assert.equal((await api('/api/admin/health','POST',{service:'all'},member.cookie)).status,401);
 const login=await api('/api/admin/login','POST',{password:env.ADMIN_PASSWORD});assert.equal(login.status,200);const c=login.cookie;
 assert.equal((await api('/api/admin/health','POST',{service:'all'},c,'https://evil.test')).status,403);
 assert.equal((await api('/api/admin/health','POST',{service:'unknown'},c)).status,400);
 sql.exec("INSERT INTO products(id,name,price,kind,status) VALUES('p','Test product',9000,'physical','published'); INSERT INTO content(id,kind,title,area,status) VALUES('a','app','Test app','Vai gáy','published'); INSERT INTO orders(code,member_id,request_id,amount,items,payment_link_id,status) VALUES(123,'none','req',9000,'[]','link-123','PENDING')");
 await healthEvent(env,'google');await healthEvent(env,'aff');await healthEvent(env,'webhook');
 const full=await api('/api/admin/health','POST',{service:'all'},c);assert.equal(full.status,200);assert.equal(full.data.checks.length,HEALTH_IDS.length);
 for(const check of full.data.checks)assert.equal(check.status,'ok',JSON.stringify(check));
 assert.equal(calls,2);assert.equal(data.size,0);assert.equal(sql.prepare('SELECT status FROM orders WHERE code=123').get().status,'PENDING');
 assert(!JSON.stringify(full).includes('test-google-secret'));assert(!JSON.stringify(full).includes('test-pay-api'));assert(full.data.saved);
 let hist=await api('/api/admin/health','GET',undefined,c);assert.equal(hist.data.history.length,1);
 delete env.PAYOS_API_KEY;const p=await api('/api/admin/health','POST',{service:'payos'},c);assert.equal(p.data.checks[0].status,'error');
 hist=await api('/api/admin/health','GET',undefined,c);assert.equal(hist.data.history.length,2);assert.equal(hist.data.history[0].checks.length,1);
 delete env.MEDIA;assert.equal((await api('/api/admin/health','POST',{service:'media'},c)).data.checks[0].status,'error');
 sql.exec("DELETE FROM settings WHERE id='health_event_webhook'");env.PAYOS_API_KEY='test-pay-api';assert.equal((await api('/api/admin/health','POST',{service:'webhook'},c)).data.checks[0].status,'untested');
 sql.exec('DROP TABLE visits');assert.equal((await api('/api/admin/health','POST',{service:'db'},c)).data.checks[0].status,'error');
 }finally{globalThis.fetch=old;sql.close()}
});
