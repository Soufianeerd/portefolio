const { chromium, firefox, webkit } = require('playwright');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const BASE = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8080/';
const sizes=[{width:1440,height:900},{width:768,height:1024},{width:390,height:844},{width:320,height:740}];
(async()=>{
 await fs.mkdir('qa-results',{recursive:true});
 const results=[];
 let failed=false;
 for(const engine of [chromium,firefox,webkit]){
 const browser=await engine.launch({headless:true});
 for(const viewport of sizes){
 const page=await browser.newPage({viewport});
 await page.route('https://app.serguides.fr/**',route=>route.abort());
 for(const path of ['', 'demos/monservice/index.html','demos/myevents/index.html']){
 try{
 const response=await page.goto(new URL(path,BASE).href,{waitUntil:'domcontentloaded'});
 assert(response&&response.ok(),'HTTP '+response?.status());
 await page.locator('h1').first().waitFor({state:'visible'});
 const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({label:e.tagName+'.'+(typeof e.className==='string'?e.className:'svg'),rect:e.getBoundingClientRect()})).filter(x=>x.rect.width>0&&x.rect.right>innerWidth+2).sort((a,b)=>b.rect.right-a.rect.right).slice(0,8).map(x=>[x.label,Math.round(x.rect.right)])}));
 assert(overflow.scroll<=overflow.width+2,'horizontal overflow: '+JSON.stringify(overflow));
 if(path.includes('monservice')){
 await page.getByRole('button',{name:'Paramédical',exact:true}).click();
 await page.getByRole('button',{name:'Patients fictifs',exact:true}).click();
 await page.getByRole('button',{name:'Ajouter un exemple'}).click();
 assert(await page.getByText('Brouillon local',{exact:true}).count()>0);
 await page.getByLabel('Rechercher').fill('introuvable');
 assert(await page.getByText('Aucun résultat.').isVisible());
 } else if(path.includes('myevents')){
 await page.getByRole('button',{name:'Créer un événement',exact:true}).click();
 await page.locator('#name').fill('Recette fictive');
 await page.locator('#date').fill('2027-06-12T15:00');
 await page.locator('#location').fill('Lieu fictif');
 await page.locator('#event-form button[type=submit]').click();
 assert(await page.getByRole('heading',{name:'Recette fictive'}).isVisible());
 await page.getByRole('button',{name:'Supprimer cet exemple'}).last().click();
 assert(await page.getByRole('heading',{name:'Recette fictive'}).count()===0);
 }else{
 if(await page.locator('.project-card').count()){
 assert(await page.locator('.project-card').count()>=6);
 await page.locator('[data-profile-tab="pme"]').click();
 assert(await page.locator('[data-profile-panel="pme"]').isVisible());
 const current=await page.locator('html').getAttribute('data-theme');
 await page.locator('[data-theme-toggle]').click();
 assert.notEqual(await page.locator('html').getAttribute('data-theme'),current);
 }else{
 assert(await page.locator('.project').count()>=18);
 await page.locator('[data-modal="iapsal"]').click();
 await page.locator('#modal-iapsal.open').waitFor();
 await page.locator('#iapsal-demo-frame').waitFor({state:'visible'});
 await page.locator('#modal-iapsal [data-close]').click();
 assert(await page.locator('#modal-iapsal.open').count()===0);
 }
 }
 await page.screenshot({path:'qa-results/'+engine.name()+'-'+viewport.width+'-'+(path.split('/')[1]||'portfolio')+'.png',fullPage:true});
 results.push({engine:engine.name(),viewport,path,status:'PASS'});
 }catch(e){failed=true;results.push({engine:engine.name(),viewport,path,status:'FAIL',error:String(e)});}
 }
 await page.close();
 }
 await browser.close();
 }
 await fs.writeFile('qa-results/responsive.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});