import fs from 'node:fs'
import {createInterface} from 'node:readline/promises'
const file='wrangler.jsonc'
const config=JSON.parse(fs.readFileSync(file,'utf8'))
const prompt=createInterface({input:process.stdin,output:process.stdout})
const id=(await prompt.question('Paste D1 database_id for hitap-christmas-db: ')).trim()
prompt.close()
if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)||/^0+(-0+)+$/.test(id))throw Error('Invalid database_id')
config.d1_databases[0].database_id=id
fs.writeFileSync(file,JSON.stringify(config,null,2)+'\n')
console.log('D1 configured:',id)
