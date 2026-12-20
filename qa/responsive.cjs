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
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
 assert(!overflow,'horizontal overflow');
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
 // Aucune réalisation ni projet client ; la vidéo de présentation est présente.
 assert(await page.locator('#realisations, .project').count()===0,'projects must not be shown');
 assert(await page.locator('#showreel [data-showreel-open]').count()===1,'showreel present');
 assert(await page.locator('[data-svc]').count()===7,'7 services');
 assert(await page.locator('[data-svc] .price, [data-svc] [class*=prix]').count()===0,'no prices on services');
 // Bouton d'un service : présélection + message pré-rempli
 await page.locator('#svc-formation .mod').first().click();
 await page.locator('#svc-formation a.btn').click();
 assert((await page.locator('#lead-message').inputValue()).includes('Word et Excel'),'prefill');
 await page.reload({waitUntil:'domcontentloaded'});
 // Onglets des tarifs
 await page.locator('#tab-sites').click();
 assert(await page.locator('#panel-sites').isVisible() && !(await page.locator('#panel-securite').isVisible()),'tabs');
 await page.locator('#tab-securite').click();
 // Formulaire pas à pas : une question à la fois, message reconstruit, écran de succès.
 let leadPayload=null;
 await page.route('https://app.serguides.fr/api/public/leads',route=>{leadPayload=JSON.parse(route.request().postData()||'{}');route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
 await page.locator('#contact').scrollIntoViewIfNeeded();
 assert((await page.locator('.step.is-current legend').innerText()).includes('De quoi avez-vous besoin'),'step 1 not shown');
 await page.locator('.choice',{hasText:'Un nouveau site'}).click();
 await page.locator('.step.is-current legend',{hasText:'C’est pour quand'}).waitFor();
 await page.locator('.choice',{hasText:'Dans le mois'}).click();
 await page.locator('.step.is-current legend',{hasText:'Votre site et votre besoin'}).waitFor();
 await page.locator('[data-step-next]').click();
 await page.locator('.step.is-current legend',{hasText:'Où vous envoyer'}).waitFor();
 await page.locator('#lead-form [type=submit]').click();
 assert(await page.locator('#lead-full-name').getAttribute('aria-invalid')==='true','empty name not flagged');
 assert(leadPayload===null,'submitted without name');
 await page.locator('#lead-full-name').fill('Test Fictif');
 await page.locator('#lead-email').fill('test@example.com');
 await page.locator('#lead-form [type=submit]').click();
 await page.locator('.form-success h3').waitFor({state:'visible'});
 assert(leadPayload&&leadPayload.service_interest==='site-web','payload service');
 assert(/Délai souhaité : dans le mois/.test(leadPayload.message),'payload timeline');
 // Une offre présélectionne la réponse 1 et ouvre la question 2.
 await page.locator('[data-form-again]').click();
 await page.locator('[data-track-cta="offer_maintenance"]').click();
 await page.locator('.step.is-current legend',{hasText:'C’est pour quand'}).waitFor();
 assert(await page.locator('input[name=service_interest][value=maintenance]').isChecked(),'preselect');
 if(viewport.width<=680){
 await page.locator('[data-menu-open]').click();
 await page.locator('#mobile-menu.is-open').waitFor();
 await page.keyboard.press('Escape');
 assert(await page.locator('#mobile-menu.is-open').count()===0,'menu not closed');
 }
 // Rien ne doit rester invisible après un défilement complet.
 await page.evaluate(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.documentElement.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}});
 await page.waitForTimeout(900);
 const hidden=await page.evaluate(()=>[...document.querySelectorAll('.reveal:not(.is-visible)')].length);
 assert(hidden===0,hidden+' reveal elements stayed hidden');
 await page.evaluate(()=>scrollTo(0,0));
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