import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
let html=read('dist/index.html').replace(/<link rel="(manifest|apple-touch-icon|icon)"[^>]*>/g,'')
const data=read('public/city.json').replaceAll('<','\\u003c')
html=html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,(_,path)=>{
 let css=read('dist'+path).replace(/\/assets\/[\w.-]+\.woff2/g,url=>'data:font/woff2;base64,'+fs.readFileSync('dist'+url).toString('base64'))
 return '<style>'+css+'</style>'
})
html=html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,(_,path)=>{
 const js=read('dist'+path).replace(/<\/script/gi,'<\\/script')
 return '<script>window.STOCKHOLM_DATA='+data+'</script><script type="module">'+js+'</script>'
})
html=html.replace('</body>','<!-- Inter Font License\n'+read('node_modules/@fontsource-variable/inter/LICENSE')+'\nThree.js License\n'+read('node_modules/three/LICENSE')+'--></body>')
fs.writeFileSync('dist/Stockholm.html',html)
