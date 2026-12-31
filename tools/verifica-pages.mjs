// Optional release check. Run from the revision deployed on GitHub Pages.
import {readdirSync,readFileSync} from 'node:fs'

const root=new URL('../dist/',import.meta.url)
const site=new URL('https://pianothshaveck.github.io/pizza-sprint-salerno/')
const files=readdirSync(root,{withFileTypes:true})
 .filter(entry=>entry.isFile()&&!entry.name.startsWith('.'))
 .map(entry=>entry.name).sort()
const failure=[]
const timeout=AbortSignal.timeout(90000)
let bytes=0
for(const name of ['',...files]){
 const path=name||'index.html'
 const expected=readFileSync(new URL(path,root))
 try{
  const response=await fetch(new URL(name,site),{
   signal:AbortSignal.any([timeout,AbortSignal.timeout(12000)]),
   redirect:'error',cache:'no-cache'
  })
  if(response.status!==200)throw Error('HTTP '+response.status)
  const contentType=response.headers.get('content-type')||''
  if(path.endsWith('.js')&&!/javascript|ecmascript/i.test(contentType))
   throw Error('Tipo di modulo non valido ('+contentType+')')
  const actual=Buffer.from(await response.arrayBuffer())
  if(!actual.equals(expected))throw Error('Contenuto diverso da dist/'+path)
  if(name)bytes+=actual.length
 }catch(error){
  failure.push(name||'/')
  console.error(name||'/',error.message,error.cause?.message||'')
  if(timeout.aborted||failure.length>=4)break
 }
}
if(failure.length)throw Error('Verifica di GitHub Pages fallita')
console.log('Home e '+files.length+' file identici alla versione locale · '+bytes+' byte')
