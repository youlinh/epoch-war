// Run with Node 22+. Exercise the same combat code used by the browser.
const fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../dist/engine.js','utf8');
const test=fs.readFileSync(__dirname+'/campaign.js','utf8');
const no=()=>{};
vm.runInNewContext(code+'\n'+test,{assert:require('node:assert/strict'),console,crypto,setupScene:no,build:no,sfx:no,notice:no,floating:no,spray:no,muzzle:no,ray:no,boom:no,show:no,closePanel:no});
