import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {DATA_DIR, listQuestions, invalid} from './workspace.mjs';
import {validateReport} from '../public/handoff-contract.js';
const file=()=>path.join(DATA_DIR,'chat-reports.json');
export function listChatReports(){try{return JSON.parse(fs.readFileSync(file(),'utf8'));}catch(e){if(e.code==='ENOENT')return [];throw e;}}
export function saveChatReport(input){const question=listQuestions().find(q=>q.id===input?.questionId);if(!question)throw invalid('Saved question not found.');const report=validateReport(input.report,question),records=listChatReports();if(records.length>=1000)throw invalid('The workspace has reached its report limit.');const record={id:'report-'+randomUUID(),title:question.title,seats:[...question.seats],questionId:question.id,importedAt:new Date().toISOString(),report};records.unshift(record);fs.mkdirSync(DATA_DIR,{recursive:true,mode:0o700});const tmp=file()+'.'+randomUUID()+'.tmp';fs.writeFileSync(tmp,JSON.stringify(records),{mode:0o600});fs.renameSync(tmp,file());return record;}
