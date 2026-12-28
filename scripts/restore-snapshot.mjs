import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const [source,prefix,db,dest,yes]=process.argv.slice(2);
if(!source||!prefix?.startsWith('snapshots/')||!db?.includes('staging')||!dest?.includes('staging')||source===dest||yes!=='--confirm-empty-staging'){
 console.error('Usage: node scripts/restore-snapshot.mjs <backup-bucket> <snapshots/.../> <empty-staging-db> <empty-staging-media-bucket> --confirm-empty-staging');process.exit(1);
}
const dir=mkdtempSync(join(tmpdir(),'moc-restore-'));
const cli=(...args)=>{const p=spawnSync('npx',['--no-install','wrangler',...args],{stdio:'inherit'});if(p.status!==0)throw new Error('Wrangler failed');};
const pull=(key,file)=>cli('r2','object','get',source+'/'+key,'--file',file,'--remote');
const q=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const tables=['settings','affiliate_products','content','categories','members','products','orders','audit','visits','media_files'];
try{
 pull(prefix+'manifest.json',join(dir,'manifest.json'));pull(prefix+'database.json',join(dir,'db.json'));
 const m=JSON.parse(readFileSync(join(dir,'manifest.json'),'utf8')),data=JSON.parse(readFileSync(join(dir,'db.json'),'utf8'));
 if(m.version!==1||!tables.every(t=>Array.isArray(data[t])))throw Error('Invalid snapshot');
 let lines=[];for(const t of tables){for(const row of data[t]){const keys=Object.keys(row);if(keys.some(k=>!/^\w+$/.test(k)))throw Error('Invalid column');lines.push('INSERT INTO '+t+'('+keys.join(',')+') VALUES('+keys.map(k=>q(row[k])).join(',')+');')}}
 writeFileSync(join(dir,'restore.sql'),lines.join('\n'));cli('d1','execute',db,'--file','schema.sql','--remote');if(lines.length)cli('d1','execute',db,'--file',join(dir,'restore.sql'),'--remote');
 for(const f of m.files){if(!/^(public|private)\/[\w-]+$/.test(f.key))throw Error('Invalid media key');const file=join(dir,'object');pull(prefix+'media/'+f.key,file);const meta=data.media_files.find(x=>x.key===f.key);cli('r2','object','put',dest+'/'+f.key,'--file',file,'--content-type',meta?.mime||'application/octet-stream','--remote')}
 console.log('Restored into staging. Validate before switching live bindings.');
}finally{rmSync(dir,{recursive:true,force:true})}
