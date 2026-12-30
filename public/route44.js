// Route selection before paint; both pushState and legacy hash navigation
// share a single deduplicated event. Direct server URLs remain refreshable.
(()=>{
 const paths={'/':'home','/video':'videos','/shop':'shop','/select':'select','/studio':'studio','/library':'library','/bai-viet':'articles','/kitchen':'kitchen','/face':'face','/payment-return':'orders'};
 const detail=[[/^\/bai\/([\w-]+)$/,'bai-'],[/^\/san-pham\/([\w-]+)$/,'product-'],[/^\/moc-select\/([\w-]+)$/,'aff-product-']];
 const pageFor=(p,h='')=>{if(h)return h.slice(1)||'home';for(const [pattern,prefix] of detail){const m=p.match(pattern);if(m)return prefix+m[1]}return paths[p]||'home'};
 window.MOC_PAGE=()=>pageFor(location.pathname,location.hash);
 let last='';
 function sync(notify=true){
   const page=window.MOC_PAGE(),key=location.pathname+(location.search||'')+(location.hash||'');
   document.documentElement.dataset.mocRoute=page==='home'?'home':'other';document.documentElement.dataset.mocPage=page;
   if(key===last)return;last=key;
   if(notify&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('moc:routechange'));
 }
 window.MOC_ROUTE_SYNC=sync;sync(false);
 function nativeChange(){
  // Legacy buttons set location.hash. Keep those routes shareable from the root.
  if(location.hash&&location.pathname!=='/'&&location.protocol!=='file:'&&typeof history!=='undefined')history.replaceState(null,'','/'+location.hash);
  sync();
 }
 window.addEventListener('hashchange',nativeChange);
 window.addEventListener('popstate',nativeChange);
 window.MOC_PUBLIC_PATH=p=>Object.hasOwn(paths,p)&&p!=='/payment-return'||detail.some(([re])=>re.test(p));
})();
