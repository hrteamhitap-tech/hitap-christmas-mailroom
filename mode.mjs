import fs from 'node:fs'
const mode=process.argv[2]
if(!['demo','live'].includes(mode))throw Error('Use demo or live')
fs.writeFileSync('public/site-mode.js','export const demoOnly='+(mode==='demo')+'\n')
console.log('Local mode: '+mode+'. Deploy to apply to Cloudflare.')
