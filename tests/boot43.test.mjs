import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
test('boot route is CSP-compatible and selects the correct shell before paint',()=>{
 const doc={documentElement:{dataset:{}}},listeners={};
 const location={pathname:'/',hash:''};
 const c=vm.createContext({document:doc,location,window:{addEventListener:(k,f)=>{listeners[k]=f}}});
 vm.runInContext(read('route44.js'),c);
 assert.equal(doc.documentElement.dataset.mocRoute,'home');
 location.hash='#shop';listeners.hashchange();assert.equal(doc.documentElement.dataset.mocRoute,'other');
 location.hash='';location.pathname='/bai/my-article';listeners.hashchange();
 assert.equal(doc.documentElement.dataset.mocPage,'bai-my-article');
 assert.equal(doc.documentElement.dataset.mocRoute,'other');
 const html=read('index.html');
 assert.match(html,/<script src="\/route44\.js\?v=4\.4\.1"><\/script>/);
 assert.doesNotMatch(html,/<script(?:\s[^>]*?)?>\s*if\(/);
 assert.match(html,/id="moc-boot-home"/);
 assert.match(html,/luxury44\.css\?v=4\.4\.1/);
});
test('catalog and session load simultaneously; bootstrap renders once only after ordered module registration',async()=>{
 const requests=[],scripts=[],resolvers={};let count=0;const app={removeAttribute(k){assert.equal(k,'aria-busy')}};
 const window={addEventListener(){}},doc={getElementById:()=>app,documentElement:{dataset:{}},createElement:()=>({}),head:{append(script){scripts.push(script);queueMicrotask(()=>script.onload())}}};
 const location={pathname:'/',search:'',hash:''};
 const context=vm.createContext({window,document:doc,location,history:{replaceState(){}},URLSearchParams,AbortSignal,console,render(){count++},fetch(url){requests.push(url);return new Promise(r=>{resolvers[url]=r})}});
 const work=vm.runInContext(read('bootstrap.js'),context);
 assert.deepEqual(requests,['/api/public/catalog','/api/session']);
 assert.equal(count,0);assert.equal(scripts.length,0);
 resolvers['/api/session']({ok:true,json:async()=>({role:'member',name:'Tester'})});
 await new Promise(r=>setImmediate(r));assert.equal(count,0);
 resolvers['/api/public/catalog']({ok:true,json:async()=>({products:[],content:[],affiliate:[]})});
 // The original script handles completion via its promise.
 await work;assert.equal(count,1);assert.equal(window.MOC_BOOTSTRAPPING,false);
 assert.equal(window.MOC_SESSION.role,'member');assert.equal(doc.documentElement.dataset.mocReady,'true');
 assert.deepEqual(scripts.map(s=>s.src.split('?')[0]),['/rich.js','/cart.js','/app.js','/theme14.js','/v141.js','/content142.js','/v142.js','/master-public.js','/video40.js','/ux44.js']);
 assert.ok(scripts.every(s=>s.async===false));
});
