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
 assert.equal(await page.locator('.demo-scene').count(),8);
 assert.equal(await page.locator('.demo-scene figcaption').count(),8);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 const scene=page.locator('[data-local-photo]');
 const waitScene=async name=>{await page.locator('[data-local-photo][data-state="ready"][data-scene="'+name+'"]').waitFor({state:'attached',timeout:12000});await page.locator('#local-image').evaluate(img=>img.decode());};
 assert.equal(await page.locator('[data-local-photo] button,[data-local-photo] select,[data-local-photo] a,[data-local-photo] .photo-control').count(),0,'No public city or photo controls');
 await waitScene('paris');
 const heroBounds=await page.locator('.city-immersion').evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,w:r.width,h:r.height,viewport:innerHeight,client:document.documentElement.clientWidth};});
 assert(Math.abs(heroBounds.x)<=1&&heroBounds.w>=heroBounds.client-2&&heroBounds.h>=heroBounds.viewport-2,'Full-screen city scene '+JSON.stringify(heroBounds));
 const desktopFirst=engine.name()==='chromium'&&viewport.width===1440;
 if(desktopFirst){
   await waitScene('paris-arc');
   await waitScene('paris-notredame');
 }
 await page.unroute('**/api/contexte');
 await page.route('**/api/contexte', route=>route.fulfill({json:{city:'New York',cityId:'new-york-us',country:'US'}}));
 // Public URL override is ignored: only the context determines the city.
 await page.goto(new URL('?ville=paris',BASE).href,{waitUntil:'domcontentloaded'});
 await waitScene('ny-times');
 if(desktopFirst){await waitScene('ny-park');await waitScene('ny-skyline');}
 await page.unroute('**/api/contexte');
 await page.route('**/api/contexte',route=>route.fulfill({json:{city:'Metz',cityId:'metz-fr',country:'FR'}}));
 await page.reload({waitUntil:'domcontentloaded'});
 await waitScene('metz');
 assert.equal(await scene.getAttribute('data-city'),'metz');
 assert.equal(await page.locator('.scene-stage,.scene-controls').count(),0);
 await page.locator('#pole-digital summary').click();
 assert.equal(await page.locator('#pole-digital').getAttribute('open'),'');
 assert(await page.locator('#pole-digital .service-link').isVisible());
 await page.locator('#pole-growth summary').click();
 assert(await page.locator('#pole-growth .service-link').isVisible());
 await page.unroute('**/api/contexte');
 await page.route('**/api/contexte', route=>route.fulfill({json:{city:'Évry-Courcouronnes',cityId:'evry-courcouronnes-fr',country:'FR'}}));
 await page.reload({waitUntil:'domcontentloaded'});
 await waitScene('evry');
 assert.equal(await scene.getAttribute('data-city'),'evry');
 if(desktopFirst){
   await waitScene('evry-place');await waitScene('evry-seine');
   const conflict=await browser.newPage({viewport,timezoneId:'Europe/Paris'});
   await conflict.route('**/api/contexte',route=>route.fulfill({json:{cityId:'new-york-us',country:'US',timezone:'America/New_York'}}));
   await conflict.goto(new URL('?ville=new-york',BASE).href,{waitUntil:'domcontentloaded'});
   await conflict.locator('[data-city="neutral"][data-state="ready"]').waitFor({state:'attached'});
   await conflict.close();
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.locator('#local-image').evaluate(e=>getComputedStyle(e).transform),'none');
 await page.locator('[data-local-photo][data-motion="off"]').waitFor({state:'attached',timeout:3000});
 assert.equal(await page.locator('#local-image').evaluate(img=>getComputedStyle(img).animationName),'none');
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
 await waitScene('desk');
 assert.equal(await scene.getAttribute('data-city'),'neutral');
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
