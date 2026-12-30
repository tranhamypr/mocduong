import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../public/',import.meta.url);
test('Vietnamese fonts are local, versioned, preloaded and all font resources exist',()=>{
 const html=readFileSync(new URL('index.html',root),'utf8');
 const css=readFileSync(new URL('type441.css',root),'utf8');
 assert.match(html,/type441\.css\?v=4\.4\.1/);
 assert.match(html,/rel="preload" href="\/fonts\/moc-serif-regular\.woff2"/);
 assert.match(css,/letter-spacing:normal/);
 for(const m of css.matchAll(/url\('\/([^']+)'\)/g))assert.ok(existsSync(new URL(m[1],root)),m[1]);
 assert.equal([...css.matchAll(/@font-face/g)].length,8);
 const theme=readFileSync(new URL('theme14.js',root),'utf8');
 assert.ok(theme.includes('Dưỡng sinh bốn mùa'));
 assert.equal(theme.normalize('NFC'),theme);
});
test('season and blood default artwork both have new versioned image assets',()=>{
 const theme=readFileSync(new URL('theme14.js',root),'utf8');
 for(const name of ['xuan','ha','thu','dong','blood','daily']){
  assert.match(theme,new RegExp(name+':\''+name+'441\''));
  assert.deepEqual(readFileSync(new URL('assets/'+name+'441.webp',root)),readFileSync(new URL('assets/'+name+'.webp',root)));
 }
});
