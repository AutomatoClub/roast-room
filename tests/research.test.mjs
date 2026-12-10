import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { SESSIONS_DIR } from '../app/lib/env.mjs';
import { researchErrors, researchLens } from '../app/lib/research.mjs';
import { personaKnowledge } from '../app/lib/knowledge.mjs';
import { loadRoster, systemFor } from '../app/lib/seats.mjs';
import { getLive } from '../app/lib/watch.mjs';
import { validateSession } from '../app/scripts/validate-session.mjs';
import { renderResearch } from '../app/public/research-view.js';
const source = {id:'E001',title:'Fixture evidence, not real research',url:'https://example.com/evidence',kind:'primary',publishedAt:null,accessedAt:'2026-12-10'};
const reportFor = seat => ({seat,status:'researched',question:'Which assumptions need testing?',answer:'Run a small test before making a large commitment.',findings:[{kind:'fact',claim:'Fixture evidence for structural checks only.',sourceIds:['E001']}],counterevidence:'The fixture does not establish real demand.',unknowns:['Actual customer behavior'],nextTest:'Interview users and test a small pilot.'});
const research = seats => ({mode:'focused',status:'complete',checkedAt:'2026-12-10',sources:[source],reports:seats.map(reportFor)});

test('all 13 bundled personas expose their actual knowledge and a distinct research assignment', () => {
  const seats = loadRoster().filter(s=>!s.custom);
  assert.equal(seats.length,13);
  const focuses = new Set();
  for (const seat of seats) {
    const data = personaKnowledge(seat);
    assert.equal(data.files.length,8);
    assert.ok(data.sourceCount >= 8);
    assert.ok(data.wordCount > 1000);
    assert.equal(data.files.find(f=>f.name==='sources.md').content.includes('S001'),true);
    assert.equal(data.lens.investigate.length,3);
    focuses.add(researchLens(seat).focus);
    assert.ok(systemFor(seat.key)[0].text.includes('sources.md'));
    assert.ok(systemFor(seat.key)[0].text.includes('no external research tools'));
  }
  assert.equal(focuses.size,13);
});
test('research requires coverage for each selected seat and traceable external facts', () => {
  const report = research(['sinek','graham']);
  assert.deepEqual(researchErrors(report,['sinek','graham'],'focused'),[]);
  const missingSeat = structuredClone(report); missingSeat.reports.pop();
  assert.ok(researchErrors(missingSeat,['sinek','graham'],'focused').some(x=>x.includes('one report per selected')));
  const badCite = structuredClone(report); badCite.reports[0].findings[0].sourceIds=['E999'];
  assert.ok(researchErrors(badCite,['sinek','graham'],'focused').some(x=>x.includes('existing evidence IDs')));
  const noCite = structuredClone(report); noCite.reports[0].findings[0].sourceIds=[];
  assert.ok(researchErrors(noCite,['sinek','graham'],'focused').some(x=>x.includes('external facts')));
  const unsafe = structuredClone(report); unsafe.sources[0].url='javascript:alert(1)';
  assert.ok(researchErrors(unsafe,['sinek','graham'],'focused').some(x=>x.includes('safe URL')));
  assert.ok(researchErrors(report,['sinek','graham'],'deep').some(x=>x.includes('mode must match')));
});
test('unavailable research is explicit and cannot be promoted to completed coverage', () => {
  const report = research(['sinek']); report.status='unavailable';report.sources=[];
  report.reports[0].status='unavailable';report.reports[0].findings=[];
  report.reports[0].answer='No browsing tools were available. Demand is unverified.';
  assert.deepEqual(researchErrors(report,['sinek'],'focused'),[]);
  report.status='complete';
  assert.ok(researchErrors(report,['sinek'],'focused').some(x=>x.includes('complete requires')));
});
test('research-enabled sessions cannot advance on missing or invalid dossiers and recover after repair', t => {
  const id='test-research-'+randomUUID(),dir=path.join(SESSIONS_DIR,id);
  fs.cpSync(path.join(SESSIONS_DIR,'2026-10-09-example-take-the-seed'),dir,{recursive:true});
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const setup=JSON.parse(fs.readFileSync(path.join(dir,'council.json'),'utf8'));
  setup.researchMode='focused';fs.writeFileSync(path.join(dir,'council.json'),JSON.stringify(setup));
  let live=getLive(id);
  assert.equal(live.status,'running');
  assert.ok(live.events.some(e=>e.type==='phase'&&e.phase==='research'));
  assert.equal(live.events.some(e=>e.type==='seat_done'),false);
  assert.ok(validateSession(dir).some(e=>e.includes('research.json')));
  const report=research(setup.seats);report.reports.pop();
  fs.writeFileSync(path.join(dir,'research.json'),JSON.stringify(report));
  assert.equal(getLive(id).status,'running');
  fs.writeFileSync(path.join(dir,'research.json'),JSON.stringify(research(setup.seats)));
  live=getLive(id);assert.equal(live.status,'done');assert.deepEqual(validateSession(dir),[]);
  const evidenceIndex=live.events.findIndex(e=>e.type==='research');
  assert.ok(evidenceIndex < live.events.findIndex(e=>e.type==='seat_done'));
});
test('research view escapes claims and rejects executable source links', () => {
  const report=research(['sinek']);report.reports[0].answer='<img src=x onerror=alert(1)>';
  report.sources[0]={...source,url:'javascript:alert(1)'};
  const html=renderResearch(report,{sinek:{name:'Simon Sinek'}});
  assert.ok(html.includes('&lt;img'));
  assert.equal(html.includes('href="javascript:'),false);
  assert.ok(html.includes('do not independently verify'));
});

test('the direct API runner rejects researched questions before any provider request', { timeout: 15000 }, async t => {
  const { spawn } = await import('node:child_process');
  const { REPO_ROOT } = await import('../app/lib/env.mjs');
  const child = spawn(process.execPath,['app/server.mjs'],{cwd:REPO_ROOT,env:{...process.env,PORT:'0',COUNCIL_RUNNER:'api',ANTHROPIC_API_KEY:'offline-test-placeholder'},stdio:['ignore','pipe','pipe']});
  t.after(()=>child.kill());
  const port = await new Promise((resolve,reject)=>{
    let output='';child.stdout.on('data',d=>{output+=d;const m=output.match(/localhost:(\d+)/);if(m)resolve(m[1]);});child.on('error',reject);child.on('exit',c=>reject(new Error('server exited '+c)));
  });
  for(const researchMode of ['focused','deep']) {
    const response=await fetch(`http://127.0.0.1:${port}/api/council`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:'A fixture question that must never reach the provider.',mode:'quick',seats:['sinek'],researchMode})});
    assert.equal(response.status,409);
    assert.match((await response.json()).error,/no browsing tools/);
  }
  assert.equal((await (await fetch(`http://127.0.0.1:${port}/api/usage`)).json()).calls,0);
});
