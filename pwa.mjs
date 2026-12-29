import {createHash} from 'node:crypto'
import {readdirSync, readFileSync, writeFileSync, statSync} from 'node:fs'

const paths=readdirSync('dist',{recursive:true})
 .filter(path=>statSync('dist/'+path).isFile() && path!='sw.js' && path!='Stockholm.html')
 .map(path=>'/'+path.replaceAll('\\','/')).sort()
const digest=createHash('sha256')
for(const url of paths)digest.update(url).update(readFileSync('dist'+url))
const code=readFileSync('worker.js','utf8')
const version=digest.update(code).digest('hex').slice(0,20)
writeFileSync('dist/sw.js', 'const cacheName="stad-'+version+'", files='+JSON.stringify(paths)+';\n'+code)
