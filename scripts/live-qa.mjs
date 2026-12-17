import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base='https://taskflow-ai-gowda-vl.vercel.app';
const suffix=randomBytes(8).toString('hex');
const password=randomBytes(24).toString('hex');
const email='qa-'+suffix+'@example.com';
const report=[];let a,b,task,browser;
async function req(path,method='GET',body,token){const r=await fetch(base+'/api'+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(25000)});const d=r.status===204?null:await r.json();return {status:r.status,data:d}}
function check(name,condition){assert.ok(condition,name);report.push(name);console.log('PASS '+name)}
await mkdir('qa-output',{recursive:true});
try{
let r=await req('/health');check('Database health',r.status===200&&r.data.status==='ok');
r=await req('/auth/register','POST',{name:'TaskFlow QA',email,password});check('Register test user',r.status===201&&!!r.data.token);a=r.data.token;
r=await req('/auth/login','POST',{email,password});check('Login',r.status===200&&!!r.data.token);a=r.data.token;
r=await req('/auth/login','POST',{email,password:'incorrect-password'});check('Reject incorrect password',r.status===401);
r=await req('/tasks');check('Reject unauthenticated task requests',r.status===401);
r=await req('/tasks','POST',{title:''},a);check('Reject invalid task',r.status===400);
r=await req('/ai/suggest','POST',{title:'Prepare for Python interview'},a);check('Mock AI suggestion',r.status===200&&r.data.mode==='mock'&&r.data.steps.length>0);
const suggestions=r.data;
r=await req('/tasks','POST',{title:'QA interview practice',description:suggestions.description,subtasks:suggestions.steps,priority:'high',category:'Testing',deadline:'2027-01-15',status:'pending'},a);check('Create task',r.status===201&&!!r.data._id);task=r.data._id;
r=await req('/tasks/'+task,'PATCH',{status:'completed',title:'QA interview practice updated'},a);check('Edit and complete task',r.status===200&&r.data.status==='completed'&&r.data.title.endsWith('updated'));
r=await req('/tasks','GET',undefined,a);check('Read own task',r.status===200&&r.data.some(t=>t._id===task));
r=await req('/auth/register','POST',{name:'TaskFlow QA second',email:'qa2-'+suffix+'@example.com',password});check('Register second user',r.status===201);b=r.data.token;
r=await req('/tasks/'+task,'GET',undefined,b);check('Other user cannot read task',r.status===404);
r=await req('/tasks/'+task,'PATCH',{title:'Unauthorized'},b);check('Other user cannot modify task',r.status===404);
r=await req('/tasks/'+task,'DELETE',undefined,b);check('Other user cannot delete task',r.status===404);
r=await req('/tasks','GET',undefined,b);check('Other user list is isolated',r.status===200&&r.data.length===0);
browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto(base);await page.getByRole('heading',{name:'Welcome back'}).waitFor();await page.screenshot({path:'qa-output/01-login.png'});
await page.getByLabel('Email',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('heading',{name:'QA interview practice updated'}).waitFor();await page.screenshot({path:'qa-output/02-dashboard.png'});
await page.getByLabel('Search tasks').fill('not-existing-qa');await page.getByText('No matching tasks.',{exact:false}).waitFor();await page.getByLabel('Search tasks').fill('QA interview');await page.getByRole('heading',{name:'QA interview practice updated'}).waitFor();check('Dashboard search',true);
await page.getByLabel('Status',{exact:true}).selectOption('pending');await page.getByText('No matching tasks.',{exact:false}).waitFor();await page.getByLabel('Status',{exact:true}).selectOption('completed');await page.getByRole('heading',{name:'QA interview practice updated'}).waitFor();check('Status filter',true);
await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByRole('dialog').waitFor();await page.screenshot({path:'qa-output/03-editor.png'});await page.getByRole('button',{name:'Generate suggestions'}).click();await page.getByText('Mode: Rule-based mock').waitFor();await page.screenshot({path:'qa-output/04-ai-suggestions.png'});check('Browser AI suggestions',true);
r=await req('/tasks/'+task,'DELETE',undefined,a);check('Delete own task',r.status===204);task=null;
r=await req('/tasks','GET',undefined,a);check('Deleted task no longer listed',r.status===200&&r.data.length===0);
}finally{if(browser)await browser.close();if(task&&a)await req('/tasks/'+task,'DELETE',undefined,a).catch(()=>{});await writeFile('qa-output/results.json',JSON.stringify({passed:report,notes:'Two synthetic QA user records may remain; no personal account was accessed. Screenshots are from live browser only.'},null,2))}
