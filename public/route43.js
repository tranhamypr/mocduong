// Runs before first paint (external so the Worker CSP permits it).
(() => {
  const paths={'/video':'videos','/shop':'shop','/select':'select','/studio':'studio','/library':'library','/bai-viet':'articles','/kitchen':'kitchen','/face':'face','/payment-return':'orders'};
  window.MOC_PAGE=()=>{
    if(location.hash) return location.hash.slice(1)||'home';
    const p=location.pathname;
    for(const [pattern,prefix] of [[/^\/bai\/([\w-]+)$/,'bai-'],[/^\/san-pham\/([\w-]+)$/,'product-'],[/^\/moc-select\/([\w-]+)$/,'aff-product-']]){
      const m=p.match(pattern);if(m)return prefix+m[1];
    }
    return paths[p]||'home';
  };
  function setRoute(){const page=window.MOC_PAGE();document.documentElement.dataset.mocRoute=page==='home'?'home':'other';document.documentElement.dataset.mocPage=page}
  setRoute();window.addEventListener('hashchange',setRoute);
})();
