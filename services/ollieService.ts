export type Brief={file:string;kind:string;content:string};
export type ClientData={slug:string;brain:any;briefs:Brief[];activity:string};
const DEMO:ClientData={slug:'dummy',brain:{name:'Dummy Client (preview)',industry:'demo',location:'Barbados',audience:'Preview only',objectives:['Show agent-brief workflow'],offers:['Dummy offer']},briefs:[{file:'demo-keywords.md',kind:'keywords',content:'# DRAFT BRIEF — Dummy — keywords\n\nPreview data only. Real briefs stay on the VM (127.0.0.1) and are written by Ollie/Fabian via CLI, no Gemini key, no spend.'}],activity:'preview'};
export async function fetchClients():Promise<ClientData[]>{try{const r=await fetch('/api/ollie/clients');if(!r.ok)throw 0;return await r.json()}catch{return[DEMO]}}
