// COMING SOON V2. Keep PREVIEW_SECRET in Worker Secrets, never in Git.
export const VERSION = 'coming-soon-v2-20261231';
const COOKIE = 'launch_preview';
const MAX_AGE = 8 * 3600;
const enc = new TextEncoder();
const privateHeaders = {
  'Cache-Control':'private, no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Launch-Gate':VERSION,
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY'
};
export function isPrivate(env) { return env.SITE_MODE !== 'public'; }
function validSecret(secret) { return typeof secret === 'string' && secret.length >= 24; }
function hex(bytes) { return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join(''); }
async function key(secret) { return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']); }
const message = (brand, exp, nonce) => enc.encode(VERSION+'|'+brand+'|'+exp+'|'+nonce);
async function issue(secret,brand) {
  const exp = Math.floor(Date.now()/1000)+MAX_AGE;
  const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
  const mac = hex(await crypto.subtle.sign('HMAC',await key(secret),message(brand,exp,nonce)));
  return exp+'.'+nonce+'.'+mac;
}
export async function hasPreview(request,env,brand) {
  if (!validSecret(env.PREVIEW_SECRET)) return false;
  const cookie = (request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));
  const token = cookie?.slice(COOKIE.length+1) || '';
  const match = /^(\d{10,12})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token);
  if (!match) return false;
  const [,expiry,nonce,mac] = match, exp=Number(expiry), now=Math.floor(Date.now()/1000);
  if (exp<=now || exp>now+MAX_AGE) return false;
  const bytes = Uint8Array.from(mac.match(/../g),v=>parseInt(v,16));
  return crypto.subtle.verify('HMAC',await key(env.PREVIEW_SECRET),bytes,message(brand,exp,nonce));
}
export function withPrivateHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k,v] of Object.entries(privateHeaders)) headers.set(k,v);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export function launchStatus(env,brand) {
  return Response.json({version:VERSION,site:brand,mode:isPrivate(env)?'private':'public'},{headers:privateHeaders});
}
export function closedAPI() {
  return Response.json({error:'Website chưa ra mắt'},{status:503,headers:{...privateHeaders,'Retry-After':'3600'}});
}
const htmlHeaders={...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function page(brand,tagline,color,form=false,error=false) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${brand} — ${form?'Preview riêng tư':'Sắp ra mắt'}</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf8f3;color:${color};font:16px/1.65 system-ui,sans-serif}main{width:min(92%,560px);padding:40px 24px;text-align:center}small{letter-spacing:.17em}h1{font-size:clamp(32px,7vw,58px);line-height:1.15;margin:16px 0}p{color:#555}form{display:grid;gap:12px;text-align:left;max-width:360px;margin:30px auto}input,button{border:1px solid #ccc;border-radius:9px;padding:13px;font:inherit;width:100%}button{background:${color};color:white;border:0;cursor:pointer}a{color:inherit}.error{color:#a12b2b}</style></head><body><main><small>${form?'PREVIEW RIÊNG TƯ':'CHUẨN BỊ RA MẮT'}</small><h1>${brand}</h1><p>${tagline}</p>${form?`<form method="post" action="/__preview"><label for="password">Mật khẩu preview</label><input id="password" type="password" name="password" required autocomplete="current-password"><button type="submit">Truy cập website</button>${error?'<p class="error">Mật khẩu không đúng hoặc chưa cấu hình. Vui lòng thử lại.</p>':''}</form><a href="/">Quay về trang chờ</a>`:'<p>Hẹn gặp bạn trong thời gian tới!</p>'}</main></body></html>`;
}
export async function launchGate(request,env,brand,tagline,color) {
  const url=new URL(request.url), p=url.pathname.replace(/\/$/,'')||'/', method=request.method;
  if(p==='/__launch-status' && ['GET','HEAD'].includes(method)) return launchStatus(env,brand);
  if(!isPrivate(env)) return null;
  if(p==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n',{headers:{...privateHeaders,'Content-Type':'text/plain; charset=utf-8'}});
  if(p==='/__preview/logout' && ['GET','POST'].includes(method)) return new Response(null,{status:303,headers:{...privateHeaders,Location:'/', 'Set-Cookie':COOKIE+'=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0'}});
  if(p==='/__preview') {
    if(method==='GET'||method==='HEAD') return new Response(method==='HEAD'?null:page(brand,tagline,color,true),{headers:htmlHeaders});
    if(method==='POST') {
      if(request.headers.get('Origin')!==url.origin) return new Response('Forbidden',{status:403,headers:privateHeaders});
      let supplied=null;
      if(Number(request.headers.get('Content-Length')||0)<=8192) {
        try { supplied=(await request.formData()).get('password'); } catch {}
      }
      if(validSecret(env.PREVIEW_SECRET) && supplied===env.PREVIEW_SECRET) {
        return new Response(null,{status:303,headers:{...privateHeaders,Location:'/', 'Set-Cookie':COOKIE+'='+await issue(env.PREVIEW_SECRET,brand)+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+MAX_AGE}});
      }
      return new Response(page(brand,tagline,color,true,true),{status:403,headers:htmlHeaders});
    }
    return new Response('Method not allowed',{status:405,headers:privateHeaders});
  }
  if(await hasPreview(request,env,brand)) return null;
  if(url.pathname.startsWith('/api/') || !['GET','HEAD'].includes(method)) return closedAPI();
  return new Response(method==='HEAD'?null:page(brand,tagline,color),{status:503,headers:{...htmlHeaders,'Retry-After':'3600'}});
}
