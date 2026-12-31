// Run before publishing when assets change. Normal local play needs no build.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const root=new URL('../dist/',import.meta.url)
const worker=new URL('offline.js',root)
const files=readdirSync(root,{withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='offline.js'&&!f.name.startsWith('.')).map(f=>f.name).sort()
const digest=createHash('sha256')
let bytes=0
for(const f of files){
 const bytesInFile=readFileSync(new URL(f,root))
 bytes+=bytesInFile.length
 digest.update(f+'\0').update(bytesInFile)
}
const source=readFileSync(worker,'utf8')
const result=source.replace(/^const revision=.*$/m,"const revision='"+digest.digest('hex').slice(0,16)+"'").replace(/^const assets=.*$/m,'const assets='+JSON.stringify(files))
// Browsers and proxies can modify HTML in transit. Ship the small offline
// entry document alongside its worker and verify its original bytes too.
const page=readFileSync(new URL('index.html',root),'utf8')
const generated=result.replace(/^const entryPage=.*$/m,()=> 'const entryPage='+JSON.stringify(page))
if(generated!==source){
 if(process.argv.includes('--check'))throw Error('Aggiorna '+fileURLToPath(worker)+' con node tools/offline.mjs')
 writeFileSync(worker,generated)
}
console.log(files.length+' risorse offline · '+bytes+' byte')
