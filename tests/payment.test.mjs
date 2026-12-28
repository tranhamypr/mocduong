import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../src/worker.js';
import {canonical,hmac,signed} from '../src/payos.js';
test('HMAC known vector and canonical signing',async()=>{
 assert.equal(await hmac('key','The quick brown fox jumps over the lazy dog'),'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
 assert.equal(canonical({returnUrl:'https://x',amount:1000,description:'MOC',orderCode:1,cancelUrl:'https://x/cancel'}),'amount=1000&cancelUrl=https://x/cancel&description=MOC&orderCode=1&returnUrl=https://x');
});
test('payment lifecycle: server-side price, signed responses, wrong amount, webhook replay, entitlement, ownership',async()=>{
 // Local SQLite adapter implements D1's interface; provider transport alone is stubbed.
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){let args=[];const stmt=db.prepare(sql);return {bind(...a){args=a;return this},async first(){return stmt.get(...args)??null},async all(){return {results:stmt.all(...args)}},async run(){const x=stmt.run(...args);return {meta:{changes:Number(x.changes)}}}}}};
 const e={DB,MEDIA:{head:async()=>({}),get:async()=>({body:'private file',customMetadata:{name:'file.pdf'}})},PAYOS_CLIENT_ID:'test-client',PAYOS_API_KEY:'test-api',PAYOS_CHECKSUM_KEY:'test-checksum'};
 let creates=0,paid=false,badAmount=false,code,price;
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(u,init)=>{assert(String(u).startsWith('https://api-merchant.payos.vn/v2/payment-requests'));assert.equal(init.headers['x-client-id'],'test-client');
 let data;if(init.method==='POST'){creates++;const b=JSON.parse(init.body);assert.equal(b.amount,9000);assert.equal(b.items[0].price,9000);assert(await signed(e,{amount:b.amount,cancelUrl:b.cancelUrl,description:b.description,orderCode:b.orderCode,returnUrl:b.returnUrl},b.signature));code=b.orderCode;price=b.amount;data={orderCode:code,amount:price,paymentLinkId:'link-1',checkoutUrl:'https://pay.payos.vn/web/link-1',status:'PENDING'}}
 else{data={id:'link-1',orderCode:code,amount:badAmount?price-1:price,amountPaid:paid?price:0,amountRemaining:paid?0:price,status:paid?'PAID':'PENDING',transactions:[]}}
 return Response.json({code:'00',data,signature:await hmac(e.PAYOS_CHECKSUM_KEY,canonical(data))});
 };
 try{
 const api=async(path,method='GET',data,cookie)=>{const r=await worker.fetch(new Request('https://moc.test'+path,{method,headers:{Origin:'https://moc.test',...(cookie?{Cookie:cookie}:{}),'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)}),e);return {status:r.status,cookie:r.headers.get('Set-Cookie')?.split(';')[0],data:r.headers.get('Content-Type')?.includes('application/json')?await r.json():await r.text()}};
 db.exec("INSERT INTO products(id,name,price,kind,file_key,status) VALUES('pdf1','PDF',9000,'digital','private/file','published')");
 const a=await api('/api/member/register','POST',{username:'alice',password:'test-password-123'});assert.equal(a.status,200);const b=await api('/api/member/register','POST',{username:'bobby',password:'test-password-123'});
 const req={requestId:'request1',items:[{id:'pdf1',quantity:1,price:1}]};
 let o=await api('/api/orders','POST',req,a.cookie);assert.equal(o.status,201);assert.equal(o.data.amount,9000);assert.equal(o.data.status,'PENDING');assert.equal(creates,1);
 const dup=await api('/api/orders','POST',req,a.cookie);assert.equal(dup.data.code,o.data.code);assert.equal(creates,1);
 assert.equal((await api('/api/orders/'+code+'/download/pdf1','GET',undefined,a.cookie)).status,403);
 assert.equal((await api('/api/orders/'+code,'GET',undefined,b.cookie)).status,404);
 const data={orderCode:code,amount:price,code:'00',paymentLinkId:'link-1',reference:'ref1'};
 const webhook={data,signature:await hmac(e.PAYOS_CHECKSUM_KEY,canonical(data))};
 assert.equal((await api('/api/payments/webhook','POST',{...webhook,signature:'fake'})).status,401);
 badAmount=true;paid=true;assert.equal((await api('/api/payments/webhook','POST',webhook)).status,409);
 badAmount=false;assert.equal((await api('/api/payments/webhook','POST',webhook)).status,200);
 assert.equal((await api('/api/payments/webhook','POST',webhook)).status,200);
 const result=await api('/api/orders/'+code,'GET',undefined,a.cookie);assert.equal(result.data.status,'PAID');assert.equal(result.data.items[0].download,true);assert(!Object.hasOwn(result.data.items[0],'file_key'));
 assert.equal((await api('/api/orders/'+code+'/download/pdf1','GET',undefined,a.cookie)).data,'private file');
 assert.equal((await api('/api/orders/'+code+'/download/pdf1','GET',undefined,b.cookie)).status,403);
 }finally{globalThis.fetch=originalFetch;db.close()}
});
