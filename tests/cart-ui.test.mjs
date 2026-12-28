import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source = name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
test('actual shop click handler updates only matching product buttons and cart totals',()=>{
 const products=[
  {id:'a',name:'Sản phẩm A',kind:'physical',price:1000,featured:true,isNew:true},
  {id:'b',name:'Sản phẩm B',kind:'physical',price:3000,featured:true,isNew:true},
  {id:'d',name:'Tệp số',kind:'digital',price:2000,featured:true,isNew:true}
 ];
 const buttons=products.map(p=>({dataset:{n:'add',v:p.id},textContent:'Thêm vào giỏ'}));
 const app={
  html:'',get innerHTML(){return this.html},set innerHTML(v){this.html=v;for(const b of buttons)b.textContent='Thêm vào giỏ'},
  querySelector(){return null}
 };
 const events={},counter={textContent:''},store=new Map();
 const context=vm.createContext({
  window:{MOC_SHOP:products,MOC_CATALOG:{products}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
  location:{hash:'#shop'},scrollY:0,scrollTo(){},data:[],affRows:[],areas:[],map(){},render(){},
  esc:v=>String(v),$:()=>app,
  document:{
   addEventListener:(name,fn)=>{events[name]=fn},
   querySelector:()=>({insertAdjacentHTML(){}}),
   querySelectorAll:s=>s==='.n'?[counter]:s==='[data-n="add"]'?buttons:[]
  }
 });
 vm.runInContext(source('cart.js'),context);
 vm.runInContext('const MOC_CART=window.MOC_CART; let cart=MOC_CART.read();',context);
 vm.runInContext(source('v141.js'),context);
 const click=b=>events.click({target:{closest:()=>b}});
 click(buttons[0]);
 assert.equal(buttons[0].textContent,'Đã thêm');
 assert.equal(buttons[1].textContent,'Thêm vào giỏ');
 assert.equal(buttons[2].textContent,'Thêm vào giỏ');
 assert.equal(counter.textContent,1);
 click(buttons[1]);click(buttons[2]);click(buttons[2]);
 assert.equal(buttons[2].textContent,'Đã đủ số lượng');
 assert.equal(counter.textContent,3);
 context.location.hash='#cart';vm.runInContext('render()',context);
 assert.match(app.innerHTML,/Tạm tính: 6\.000₫/);
 assert.match(app.innerHTML,/data-cart-id="d"[\s\S]*?data-n="add" data-v="d"[^>]*disabled/);
 click({dataset:{n:'less',v:'b'}});
 assert.match(app.innerHTML,/Tạm tính: 3\.000₫/);
 assert.doesNotMatch(app.innerHTML,/data-cart-id="b"/);
 assert.deepEqual(JSON.parse(store.get('moc-cart-v2')),['a','d']);
});
