export type Brief={file:string;kind:string;content:string};
export type ClientData={slug:string;brain:any;briefs:Brief[];activity:string};
import {PREVIEW} from './previewData';
const DEMO:ClientData={slug:'dummy',brain:{name:'Dummy Client (preview)',industry:'demo',location:'Barbados',audience:'Preview only',objectives:['Show agent-brief workflow'],offers:['Dummy offer']},briefs:[{file:'demo-keywords.md',kind:'keywords',content:'# DRAFT BRIEF — Dummy — keywords\n\nPreview data only. Real briefs stay on the VM (127.0.0.1) and are written by Ollie/Fabian via CLI, no Gemini key, no spend.'}],activity:'preview'};
export async function fetchClients():Promise<ClientData[]>{try{const r=await fetch('/api/ollie/clients');if(!r.ok)throw 0;const j=await r.json();return Array.isArray(j)&&j.length?j:PREVIEW}catch{return PREVIEW.length?PREVIEW:[DEMO]}}
