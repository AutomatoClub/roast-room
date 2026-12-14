import {validateReport,safeURL,questionRevision} from '../app/public/handoff-contract.js';
import {recommendValidators} from '../app/lib/recommend.mjs';
// Sites dispatch supplies authenticated identity. Deploy only behind that boundary.
const problem=(message,status=400)=>{throw Object.assign(Error(message),{status});};
const field=(v,name,max,min=0)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max?v.trim():problem(`${name} must contain ${min}–${max} characters.`);
export async function handleAPI(request,env,seed){
 const url=new URL(request.url),p=url.pathname,user=request.headers.get('oai-authenticated-user-id');
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
 try{
 if(!user)return reply({error:'Sign in to access your private workspace.'},401);
 if(!env.DB)return reply({error:'Workspace storage is not configured.'},503);
 if(!['GET','POST'].includes(request.method))return reply({error:'Method not allowed.'},405);
 let input;
 if(request.method==='POST'){
  if(request.headers.get('origin')!==url.origin || !/^application\/json\b/i.test(request.headers.get('content-type')||''))return reply({error:'Use the signed-in website to make changes.'},403);
  const reader=request.body?.getReader();let size=0,chunks=[];if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>200000){await reader.cancel();return reply({error:'Request too large.'},413);}chunks.push(value);}
  try{const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}input=JSON.parse(new TextDecoder().decode(bytes));}catch{return reply({error:'Valid JSON is required.'},400);}
 }
 const all=async kind=>(await env.DB.prepare('SELECT body FROM records WHERE user_id = ? AND kind = ? ORDER BY updated_at DESC LIMIT 1000').bind(user,kind).all()).results.map(r=>JSON.parse(r.body));
 const get=async(kind,id)=>{const r=await env.DB.prepare('SELECT body FROM records WHERE user_id = ? AND kind = ? AND id = ?').bind(user,kind,id).first();return r?JSON.parse(r.body):null;};
 const put=async(kind,id,value)=>env.DB.prepare('INSERT INTO records (user_id,kind,id,body,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(user_id,kind,id) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at').bind(user,kind,id,JSON.stringify(value),new Date().toISOString()).run();
 const catalog=[...seed.seats,...await all('validator')];
 const checkSeats=keys=>{if(!Array.isArray(keys)||keys.length<1||keys.length>9||new Set(keys).size!==keys.length||keys.some(k=>!catalog.some(s=>s.key===k)))problem('Choose 1–9 different validators.');return [...keys];};
 if(p==='/api/seats'&&request.method==='GET')return reply({seats:catalog,board:seed.board,runner:'handoff',hasKey:false,hosted:true});
 if(p==='/api/questions'){
  if(request.method==='GET')return reply({questions:await all('question')});
  const previous=input.id?await get('question',input.id):null;if(input.id&&!previous)problem('Saved question not found.',404);
  if(!['full','quick'].includes(input.mode)||!['none','focused','deep'].includes(input.researchMode))problem('Choose a valid meeting and research mode.');
  if(!previous&&(await all('question')).length>=500)problem('Question limit reached.');
  const q={id:previous?.id||'q-'+crypto.randomUUID(),title:field(input.title,'Title',100,3),prompt:field(input.prompt,'Question',4000,10),mode:input.mode,researchMode:input.researchMode,seats:checkSeats(input.seats),createdAt:previous?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};q.updatedAt=questionRevision(previous,q);await put('question',q.id,q);return reply({question:q});
 }
 if(p==='/api/validators'&&request.method==='POST'){
  const previous=input.key?await get('validator',input.key):null;if(input.key&&!previous)problem('Only your custom profiles can be edited.');
  if(!previous&&(await all('validator')).length>=100)problem('Custom profile limit reached.');
  const name=field(input.name,'Name',80,2),key=previous?.key||'custom-'+crypto.randomUUID().slice(0,8);
  if(catalog.some(s=>s.key!==key&&[s.name,s.short].some(n=>n.toLowerCase()===name.toLowerCase())))problem('That name already exists.');
  if(!Array.isArray(input.sources)||input.sources.length>12||input.sources.some(s=>typeof s!=='string'||s.length>1000||!safeURL(s)))problem('Use up to 12 HTTP(S) sources without credentials.');
  const v={key,slug:key,custom:true,name,short:previous?.short||name,initials:name.split(/\s+/).map(w=>[...w][0]).slice(0,2).join('').toUpperCase(),pillar:field(input.pillar,'Expertise',120,3),question:field(input.question,'Core question',240,10),perspective:field(input.perspective,'Perspective',3000,10),principles:field(input.principles||'','Principles',6000),knowledge:field(input.knowledge||'','Notes',16000),sources:input.sources.map(safeURL),color:/^#[0-9a-f]{6}$/i.test(input.color||'')?input.color:'#55d6be',createdAt:previous?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};await put('validator',key,v);return reply({validator:v});
 }
 if(p.startsWith('/api/knowledge/')&&request.method==='GET'){const key=decodeURIComponent(p.slice(15)),seat=catalog.find(s=>s.key===key);if(!seat)problem('Validator not found.',404);return reply(seed.knowledge[key]||{custom:true,files:[],note:'User-provided references, not verified evidence.',lens:{focus:seat.pillar}});}
 if(p==='/api/recommendations'&&request.method==='POST')return reply(recommendValidators(input.prompt,catalog));
 if(p==='/api/chat-reports'){
  if(request.method==='GET')return reply({reports:await all('report')});
  const q=await get('question',input.questionId);if(!q)problem('Saved question not found.',404);if((await all('report')).length>=1000)problem('Report limit reached.');
  const record={id:'report-'+crypto.randomUUID(),title:q.title,seats:q.seats,questionId:q.id,importedAt:new Date().toISOString(),report:validateReport(input.report,q)};await put('report',record.id,record);return reply(record);
 }
 if(p==='/api/voice'&&request.method==='GET')return reply({ready:true,provider:'chat-handoff',maxSeconds:180,message:'Record on this device, download the audio, transcribe it in a supported chat or dictation app, then paste and review the transcript here. This website does not upload your audio.'});
 if(p==='/api/transcribe')return reply({error:'Hosted voice uses audio download and transcript review. No cloud transcription API is connected.'},409);
 if(p==='/api/sessions'&&request.method==='GET')return reply({sessions:[],running:null,live:null});
 if(p==='/api/usage'&&request.method==='GET')return reply({calls:0,input:0,output:0});
 if(p==='/api/council')return reply({error:'Continue in your chat and import its result. Opening the chat does not start an automatic run.'},409);
 return reply({error:'Not found.'},404);
 }catch(e){return reply({error:e.status?e.message:'Could not save or load your workspace. Please retry.'},e.status||500);}
}
