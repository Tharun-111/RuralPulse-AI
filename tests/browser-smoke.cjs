// Run with PLAYWRIGHT_MODULE and CHROMIUM_PATH if Chromium is provided separately.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const port=Number(process.env.SMOKE_PORT||4179),base=process.env.SMOKE_URL||'http://127.0.0.1:'+port;
const server=process.env.SMOKE_URL?null:spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:'ignore'});
(async()=>{
 let browser;
 try{
  for(let n=0;n<50;n++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,300));}
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']});
  const page=await browser.newPage({viewport:{width:1366,height:820}}); const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base); await page.getByRole('heading',{name:'A healthier, connected village.'}).waitFor();
  const nav=async(label)=>{await page.getByRole('navigation').getByText(label,{exact:false}).click();};
  await nav('Asset register');
  await page.locator('#asset-form [name=name]').fill('Demo rainwater pump');
  await page.locator('#asset-form [name=households]').fill('75');
  await page.getByRole('button',{name:'Save asset'}).click();
  await page.getByText('Demo rainwater pump',{exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:'Demo rainwater pump'}).getByRole('button',{name:'Edit'}).click();
  await page.locator('#asset-form [name=condition]').fill('32');
  await page.getByRole('button',{name:'Save asset'}).click();
  await page.getByRole('row').filter({hasText:'Demo rainwater pump'}).getByText('32/100',{exact:false}).waitFor();
  await nav('Health checks');await page.getByRole('heading',{name:'Demo rainwater pump'}).waitFor();
  assert.ok(await page.getByRole('heading',{name:'Demo rainwater pump'}).locator('..').getByText('Critical',{exact:true}).isVisible());
  await nav('Grievances');
  await page.locator('#issue-form [name=title]').fill('School roof damage');
  await page.locator('#issue-form [name=description]').fill('School facility roof damaged after rain');
  await page.getByRole('button',{name:'Suggest category from wording'}).click();
  assert.equal(await page.locator('#issue-form [name=type]').inputValue(),'school');
  await page.locator('#issue-form [name=severity]').fill('4');
  await page.locator('#issue-form [name=households]').fill('70');
  await page.getByRole('button',{name:'Submit grievance'}).click();
  await page.getByRole('row').filter({hasText:'School roof damage'}).getByText('Reported',{exact:true}).waitFor();
  await nav('Work coordination');
  await page.locator('.queue-row').filter({hasText:'School roof damage'}).getByRole('button',{name:'Assign demo crew'}).click();
  await nav('Grievances');
  let row=page.getByRole('row').filter({hasText:'School roof damage'});
  await row.getByRole('button',{name:'In progress'}).click();
  await row.getByRole('button',{name:'Resolved'}).click();
  await row.getByRole('button',{name:'Closed'}).click();
  await row.getByText('Closed',{exact:true}).waitFor();
  await nav('Service demand');
  const c=page.locator('.card').filter({has:page.getByRole('heading',{name:'Drinking water demand',exact:true})});
  await c.locator('[name=usage]').fill('1100');await c.getByRole('button',{name:'Update reading'}).click();
  await c.getByText('92%',{exact:true}).waitFor();
  await c.getByText('High demand',{exact:true}).waitFor();
  await page.reload();await c.getByText('92%',{exact:true}).waitFor();
  await page.locator('#role').selectOption('resident');await nav('Asset register');assert.equal(await page.locator('#asset-form').count(),0);
  await page.locator('#role').selectOption('admin');await nav('Administration');await page.getByText('Moved School roof damage to Closed',{exact:true}).waitFor();
  assert.equal(errors.length,0,errors.join('\n'));
  await page.setViewportSize({width:390,height:844});await page.goto(base+'/#overview');
  await page.getByRole('heading',{name:'A healthier, connected village.'}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile document overflow');
  await nav('Asset register');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile asset table overflow');
  await nav('Grievances');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile grievance form overflow');
  assert.equal(errors.length,0,errors.join('\n'));
  if(process.env.SCREENSHOT){await page.goto(base+'/#overview');await page.screenshot({path:process.env.SCREENSHOT,fullPage:true})}
  console.log('Desktop + mobile browser smoke passed: create/edit asset, health, classify/report grievance, assign/in-progress/resolve/close, demand update, persistence, role preview, audit and responsive layout.');
 }finally{if(browser)await browser.close();if(server)server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
