import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
test('Health UI: initial unknown states, partial results, history and HTML escaping',()=>{
 const context={window:{},document:{addEventListener(){}},Date};vm.createContext(context);
 vm.runInContext(readFileSync(new URL('../public/health35.js',import.meta.url),'utf8'),context);
 const view=context.window.MocHealth.view;
 let html=view({services:['db','media','google'],history:[]});assert.equal((html.match(/health-badge untested/g)||[]).length,3);
 html=view({services:['db','media','google'],history:[{at:'2026-12-29T03:00:00Z',durationMs:20,checks:[{id:'media',status:'error',detail:'<script>invalid</script>',ms:4}]},{at:'2026-12-29T02:00:00Z',durationMs:10,checks:[{id:'db',status:'ok',detail:'D1 OK',ms:3},{id:'media',status:'ok',detail:'R2 OK',ms:4}]}]});
 assert.match(html,/health-card ok[^>]*><small>Hoạt động<\/small><b>1<\/b>/);
 assert.match(html,/health-card error[^>]*><small>Lỗi<\/small><b>1<\/b>/);
 assert.match(html,/health-card untested[^>]*><small>Chưa xác minh<\/small><b>1<\/b>/);
 assert(!html.includes('<script>invalid</script>'));assert(html.includes('&lt;script&gt;invalid&lt;/script&gt;'));
 assert.equal((html.match(/<details>/g)||[]).length,2);
});
