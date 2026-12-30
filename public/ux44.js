// UI-only behavior: responsive navigation, accessible menu state, and
// same-document navigation for public links. Never intercept API/auth/payment
// URLs, external destinations, downloads, or modified/new-tab clicks.
(()=>{
 const header=document.querySelector('.moc-header'),toggle=document.getElementById('moc-menu-toggle');
 const setMenu=(open,focus=false)=>{
  if(!header||!toggle)return;
  header.dataset.menuOpen=String(open);toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Đóng menu':'Mở menu');if(focus)toggle.focus();
 };
 toggle?.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle?.getAttribute('aria-expanded')==='true')setMenu(false,true)});
 document.addEventListener('click',e=>{
  if(header&&!header.contains(e.target))setMenu(false);
  const a=e.target.closest?.('a[href]');if(!a)return;
  if(header?.contains(a))setMenu(false);
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download')||a.relList.contains('sponsored'))return;
  if(document.documentElement.dataset.mocReady!=='true'||!/^https?:$/.test(location.protocol))return;
  const raw=a.getAttribute('href');if(!raw||!/^\/(?!\/)|^#/.test(raw))return;
  const u=new URL(raw,location.origin+'/');
  if(u.origin!==location.origin||u.search||!window.MOC_PUBLIC_PATH?.(u.pathname))return;
  if(u.hash&&u.pathname!=='/')return;
  if(u.hash==='#admin')return;
  e.preventDefault();
  const next=u.pathname+u.hash;
  if(next!==location.pathname+location.hash){history.pushState(null,'',next);window.MOC_ROUTE_SYNC()}
  else window.scrollTo(0,0);
 });
 function updateRoute(){
  setMenu(false);
  const page=window.MOC_PAGE();
  document.querySelectorAll('.moc-header a[data-route],.mobile-nav a').forEach(a=>{
   const route=a.dataset.route||a.hash.slice(1);
   if(page===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  const title=document.querySelector('#app h1')?.textContent.trim()||document.querySelector('#app h2')?.textContent.trim();
  document.title=page==='home'?'Mộc Dưỡng · Hiểu cơ thể – Yêu bản thân':(title?title+' · Mộc Dưỡng':'Mộc Dưỡng');
 }
 window.addEventListener('moc:routechange',updateRoute);
 // Initial render completes after modules have been registered.
 window.MOC_UX_READY=updateRoute;
})();
