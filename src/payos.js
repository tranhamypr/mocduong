const encoder=new TextEncoder();
export const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function hmac(key,data){
 const k=await crypto.subtle.importKey('raw',encoder.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',k,encoder.encode(data)));
}
export function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function normalize(v){if(Array.isArray(v))return v.map(normalize);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,normalize(v[k]) ]));return v}
export function canonical(o){return Object.keys(o).sort().map(k=>{const v=o[k];return k+'='+(v==null||v==='undefined'||v==='null'?'':typeof v==='object'?JSON.stringify(normalize(v)):String(v))}).join('&')}
export function paymentConfigured(e){return !!(e.PAYOS_CLIENT_ID&&e.PAYOS_API_KEY&&e.PAYOS_CHECKSUM_KEY)}
export async function signed(e,data,signature){return !!e.PAYOS_CHECKSUM_KEY&&!!data&&equal(await hmac(e.PAYOS_CHECKSUM_KEY,canonical(data)),signature)}
export async function payos(e,path,method='GET',payload){
 if(!paymentConfigured(e))throw new Error('payOS chưa cấu hình');
 const r=await fetch('https://api-merchant.payos.vn/v2/payment-requests'+path,{method,headers:{'x-client-id':e.PAYOS_CLIENT_ID,'x-api-key':e.PAYOS_API_KEY,'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(15000)});
 const x=await r.json();if(!r.ok||x.code!=='00'||!await signed(e,x.data,x.signature))throw new Error('Không xác minh được phản hồi payOS');return x.data;
}
export async function createPayment(e,{code,amount,items},origin){
 const base={amount,cancelUrl:origin+'/payment-return',description:'MOC '+code,orderCode:code,returnUrl:origin+'/payment-return'};
 return payos(e,'','POST',{...base,items:items.map(x=>({name:x.name.slice(0,100),quantity:x.quantity,price:x.price})),signature:await hmac(e.PAYOS_CHECKSUM_KEY,canonical(base))});
}
export function validProviderOrder(order,p){
 return Number(p.orderCode)===order.code&&Number(p.amount)===order.amount&&typeof p.id==='string'&&(!order.payment_link_id||order.payment_link_id===p.id);
}
