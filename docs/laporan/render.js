// Merender flowchart.html dan alur-ai.html menjadi PNG untuk laporan: node docs/laporan/render.js
const {chromium}=require('../../node_modules/playwright');const path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1600,height:300},deviceScaleFactor:2});
for(const n of ['flowchart','alur-ai']){await p.goto('file://'+path.join(__dirname,n+'.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:path.join(__dirname,n+'.png'),fullPage:true})}
await b.close()})();
