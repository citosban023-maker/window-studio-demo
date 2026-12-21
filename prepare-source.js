import {mkdirSync,copyFileSync} from "node:fs"
mkdirSync('public',{recursive:true})
for (const name of ['home.webp','manrope-cyrillic-wght-normal.woff2','manrope-latin-wght-normal.woff2','manrope-LICENSE.txt']) copyFileSync(name,'public/'+name)
copyFileSync('template.html','index.html')
