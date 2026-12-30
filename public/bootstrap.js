(async()=>{
 const path=location.pathname,params=new URLSearchParams(location.search);
 if(path==='/payment-return'){window.MOC_RETURN_CODE=params.get('orderCode');history.replaceState(null,'','/#orders')}
 window.MOC_ROUTE_SYNC?.(false);
 if(location.hash==='#admin'){location.replace('/admin.html');return}
 window.MOC_BOOTSTRAPPING=true;
 const empty={content:[],products:[],affiliate:[],videos:[],settings:{},categories:[],paymentReady:false};
 const get=async(url,ms)=>{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('API '+r.status);return r.json()};
 // Independent API requests run in parallel. No partial rendering or late public
 // page rerender from the session response.
 const [catalog,session]=await Promise.all([
  get('/api/public/catalog',8000).catch(()=>({...empty,error:true})),
  get('/api/session',5000).catch(()=>({role:null,name:''}))
 ]);
 window.MOC_CATALOG={...empty,...catalog};
 window.MOC_SESSION=session;
 window.MOC_SHOP=window.MOC_CATALOG.products.map(x=>({...x,isNew:true}));
 // Dynamic classic scripts with async=false download in parallel, execute in
 // insertion order. All wrappers register before the initial render.
 await Promise.all(['rich.js','cart.js','app.js','theme14.js','v141.js','content142.js','v142.js','master-public.js','video40.js','ux44.js'].map(src=>new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.async=false;s.src='/'+src+'?v=4.4.1';s.onload=resolve;s.onerror=reject;document.head.append(s);
 })));
 window.MOC_BOOTSTRAPPING=false;
 if(typeof render==='function')render();
 document.getElementById('app').removeAttribute('aria-busy');
 document.documentElement.dataset.mocReady='true';
 window.MOC_UX_READY?.();
})().catch(err=>{
 console.error('Mộc Dưỡng boot',err);
 window.MOC_BOOTSTRAPPING=false;
 const app=document.getElementById('app');
 app.innerHTML='<section class="moc-boot-status" role="alert"><h1>Chưa tải được Mộc Dưỡng</h1><p>Vui lòng kiểm tra kết nối và tải lại trang.</p><a class="moc-primary" href="">Tải lại trang</a></section>';
 app.removeAttribute('aria-busy');
});
