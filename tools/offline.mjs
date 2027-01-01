// Run before publishing when assets change. Normal local play needs no build.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const root=new URL('../dist/',import.meta.url)
const worker=new URL('offline.js',root)
const files=readdirSync(root,{withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='offline.js'&&!f.name.startsWith('.')).map(f=>f.name).sort()
// A browser reload can revalidate the HTML while reusing every module
// from its HTTP cache. Give each changed module its own URL, including
// nested imports. Keep unchanged assets reusable between releases.
const versioned=new Map()
for(const file of files.filter(f=>/\.(js|css)$/.test(f))){
 const hash=createHash('sha256').update(readFileSync(new URL(file,root))).digest('hex').slice(0,16)
 versioned.set(file,file+'?ps='+hash)
}
const imports={}
for(const [file,url] of versioned)if(file.endsWith('.js'))imports['./'+file]='./'+url
const entry=new URL('index.html',root)
const original=readFileSync(entry,'utf8')
const shell=original.replace(/<script type="importmap">.*?<\/script>/,
 '<script type="importmap">'+JSON.stringify({imports})+'</script>')
 .replace(/href="([\w.-]+\.(?:css|js))(?:\?ps=\w+)?"/g,(_,file)=>'href="'+versioned.get(file)+'"')
 .replace(/import\('\.\/gioco\.js(?:\?ps=\w+)?'\)/,"import('./"+versioned.get('gioco.js')+"')")
// Display the uncompressed payload of the same files the worker stores.
// Keep the HTML in this calculation even when the import map changes size.
const payload=files.filter(f=>f!=='index.html').reduce((n,f)=>n+statSync(new URL(f,root)).size,0)
const sizeLabel=html=>((payload+Buffer.byteLength(html))/1e6).toFixed(1).replace('.',',')
const withSize=html=>html.replace(/data-offline-mb="[\d,]+"/,'data-offline-mb="'+sizeLabel(html)+'"')
const page=withSize(withSize(shell))
if(!page.includes('data-offline-mb="'+sizeLabel(page)+'"'))throw Error('Dimensione offline assente')
if(!page.includes('<script type="importmap">')||page.includes('href="undefined"'))throw Error('Controlla i riferimenti in index.html')
if(page!==original){
 if(process.argv.includes('--check'))throw Error('Aggiorna index.html con node tools/offline.mjs')
 writeFileSync(entry,page)
}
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
const generated=result.replace(/^const entryPage=.*$/m,()=> 'const entryPage='+JSON.stringify(page))
if(generated!==source){
 if(process.argv.includes('--check'))throw Error('Aggiorna '+fileURLToPath(worker)+' con node tools/offline.mjs')
 writeFileSync(worker,generated)
}
console.log(files.length+' risorse offline · '+bytes+' byte')
