import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../public/cart.js', import.meta.url), 'utf8');
const products = [
 {id:'digital',name:'Tệp số',kind:'digital',price:2000},
 {id:'physical-a',name:'Trùng tên',kind:'physical',price:1000},
 {id:'physical-b',name:'Trùng tên',kind:'physical',price:3000},
 ...Array.from({length:32},(_,i)=>({id:'p'+i,name:'Product '+i,kind:'physical',price:1000}))
];
function fixture(legacy, saved, error=false) {
 const store = new Map();
 if(legacy!==undefined)store.set('moc-cart',JSON.stringify(legacy));
 if(saved!==undefined)store.set('moc-cart-v2',JSON.stringify(saved));
 const window = {MOC_CATALOG:{products:error?[]:products,error}};
 vm.runInNewContext(source,{window,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
 return {cart:window.MOC_CART,store};
}
const plain = x => JSON.parse(JSON.stringify(x));
test('legacy cart migration preserves legacy storage; ambiguous names not assigned',()=>{
 const {cart,store}=fixture(['Tệp số','Tệp số','Trùng tên','Product 0','Gone']);
 assert.deepEqual(plain(cart.read()),['digital','p0']);
 cart.persist(cart.read());
 assert.deepEqual(JSON.parse(store.get('moc-cart-v2')),['digital','p0']);
 assert.deepEqual(JSON.parse(store.get('moc-cart')),['Tệp số','Tệp số','Trùng tên','Product 0','Gone']);
});
test('stable IDs separate same-name products and calculate exact total',()=>{
 const {cart}=fixture();
 const a=cart.update([],'physical-a','add');
 const b=cart.update(a.values,'physical-b','add');
 const c=cart.update(b.values,'physical-a','add');
 assert.deepEqual(plain(c.values),['physical-a','physical-b','physical-a']);
 const rows=cart.rows(c.values);
 assert.deepEqual(plain(rows.map(x=>[x.product.id,x.quantity])),[['physical-a',2],['physical-b',1]]);
 assert.equal(rows.reduce((s,x)=>s+x.product.price*x.quantity,0),5000);
 assert.deepEqual(plain(cart.update(c.values,'physical-a','less').values),['physical-b','physical-a']);
});
test('digital limit 1, physical limit 20, max 30 distinct products, buy does not duplicate',()=>{
 const {cart}=fixture();
 assert.equal(cart.update(['digital'],'digital','add').status,'limit');
 assert.equal(cart.update(['digital'],'digital','buy').status,'present');
 assert.equal(cart.update(Array(20).fill('physical-a'),'physical-a','add').status,'limit');
 assert.equal(cart.update(Array.from({length:30},(_,i)=>'p'+i),'p30','add').status,'limit');
 assert.equal(cart.update([], 'missing','add').status,'missing');
});
test('cart reload retains IDs and catalog outage does not erase stored cart',()=>{
 const {cart,store}=fixture(undefined,['physical-a','physical-b']);
 assert.deepEqual(plain(cart.read()),['physical-a','physical-b']);
 const offline=fixture(undefined,['physical-a'],true);
 offline.cart.persist([]);
 assert.deepEqual(JSON.parse(offline.store.get('moc-cart-v2')),['physical-a']);
});
