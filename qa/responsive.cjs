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
 await page.route('**/api/contexte', route=>route.fulfill({json:{city:'Paris',cityId:'paris-fr',country:'FR'}}));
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
 assert.equal(await page.locator('.project-card,.project,[data-living-world],.lw-scene').count(),0,'No project showcase or synthetic skyline');
 assert.equal(await page.locator('a[href*="realisations.html"], a[href*="demos/"], a[href*="showreel"]').count(),0,'No public creation links');
 assert.equal(await page.locator('.service-detail').count(),8);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.getByText('Paris · La tour Eiffel',{exact:true}).waitFor();
 await page.locator('#local-image').evaluate(img=>img.decode());
 assert.match(await page.locator('#local-image').getAttribute('src'),/paris\.webp$/);
 const heroBounds=await page.locator('.city-immersion').evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,w:r.width,h:r.height,viewport:innerHeight,client:document.documentElement.clientWidth};});
 assert(Math.abs(heroBounds.x)<=1&&heroBounds.w>=heroBounds.client-2&&heroBounds.h>=heroBounds.viewport-2,'Full-screen city scene '+JSON.stringify(heroBounds));
 if(engine.name()==='chromium'&&viewport.width===1440){
   await page.getByText('Paris · Arc de Triomphe',{exact:true}).waitFor({timeout:12000});
   assert.match(await page.locator('#local-image').getAttribute('src'),/paris-arc\.webp$/);
 }
 await page.locator('#city-pause').click();
 assert.equal(await page.locator('#city-pause').getAttribute('aria-pressed'),'true');
 await page.locator('#city-choice').selectOption('new-york');
 await page.getByText('New York · Times Square',{exact:true}).waitFor();
 await page.locator('#city-next').click();
 await page.getByText('New York · Central Park · Bow Bridge',{exact:true}).waitFor();
 await page.locator('#local-image').evaluate(img=>img.decode());
 await page.locator('#city-next').click();
 await page.getByText('New York · Manhattan · Empire State Building',{exact:true}).waitFor();
 await page.locator('#local-image').evaluate(img=>img.decode());
 await page.locator('#city-prev').click();
 await page.getByText('New York · Central Park · Bow Bridge',{exact:true}).waitFor();
 await page.locator('#city-choice').selectOption('metz');
 await page.getByText('Metz · Temple Neuf et Moselle',{exact:true}).waitFor();
 await page.locator('#local-image').evaluate(img=>img.decode());
 assert.match(await page.locator('#local-image').getAttribute('src'),/metz\.webp$/);
 await page.locator('[data-scene-step="1"]').click();
 await page.locator('#scene-status').filter({hasText:'Référencement & visibilité'}).waitFor();
 assert(await page.locator('#pole-growth').evaluate(e=>e.open));
 await page.locator('#pole-digital summary').click();
 assert.equal(await page.locator('#pole-digital').getAttribute('open'),'');
 assert(await page.locator('#pole-digital .service-link').isVisible());
 await page.locator('#scene-status').filter({hasText:'Sites web & applications'}).waitFor();
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.locator('#local-image').evaluate(e=>getComputedStyle(e).transform),'none');
 await page.locator('#city-pause:disabled').waitFor({state:'attached',timeout:3000});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('[data-profile-tab="pme"]').click();
 assert(await page.locator('[data-profile-panel="pme"]').isVisible());
 const current=await page.locator('html').getAttribute('data-theme');
 await page.locator('[data-theme-toggle]').click();
 assert.notEqual(await page.locator('html').getAttribute('data-theme'),current);
 await page.locator('[data-theme-toggle]').click();
 await page.unroute('**/api/contexte');
 await page.route('**/api/contexte',route=>route.fulfill({json:{city:'Bordeaux',cityId:'bordeaux-fr',country:'FR'}}));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByText('Pas de photographie vérifiée pour cette ville · choisissez une ville',{exact:true}).waitFor();
 assert.match(await page.locator('#local-image').getAttribute('src'),/desk\.webp$/,'Unknown city must not be a nearby city');
 await page.locator('#local-image').evaluate(img=>img.decode());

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
