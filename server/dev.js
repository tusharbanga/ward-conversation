import {spawn} from 'node:child_process'
const api=spawn(process.execPath,['server/index.js'],{stdio:'inherit',env:process.env})
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1'],{stdio:'inherit',env:process.env})
let closing=false
function stop(code=0){if(closing)return;closing=true;api.kill();vite.kill();process.exitCode=code}
api.on('exit',code=>stop(code||0));vite.on('exit',code=>stop(code||0))
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop())
