import React,{useEffect,useState} from 'react';
import {fetchClients,ClientData} from '../services/ollieService';
export default function AgentBriefs({kind}:{kind?:string}){
 const [clients,setClients]=useState<ClientData[]>([]);const [slug,setSlug]=useState('');const [sel,setSel]=useState(0);
 useEffect(()=>{fetchClients().then(c=>{setClients(c);setSlug(c.find(x=>x.slug!=='dummy')?.slug||c[0]?.slug||'')})},[]);
 const client=clients.find(c=>c.slug===slug);const briefs=(client?.briefs||[]).filter(b=>!kind||b.kind===kind);
 return <div className="p-6 overflow-y-auto h-full"><h2 className="text-2xl font-bold">Agent Briefs{kind?` — ${kind}`:''}</h2>
 <p className="text-sm text-gray-500 mt-1">Preloaded brands we work on. AI runs agent-side via CLI briefs (Ollie/Fabian on VM) — no Gemini key, no spend, drafts for Devon only. Preview shows seeded public-facts briefs; new briefs appear after agent runs CLI.</p>
 <select aria-label="Client" className="mt-4 border rounded px-3 py-2" value={slug} onChange={e=>{setSlug(e.target.value);setSel(0)}}>{clients.map(c=><option key={c.slug} value={c.slug}>{c.brain?.name||c.slug}</option>)}</select>
 {client&&<div className="mt-4 bg-white border rounded-xl p-4"><h3 className="font-semibold">Project Brain</h3><p className="text-sm mt-1">{client.brain?.industry} · {client.brain?.location} · {client.brain?.audience}{client.brain?.website?` · ${client.brain.website}`:''}</p><ul className="list-disc ml-5 text-sm mt-2">{(client.brain?.offers||[]).map((o:string)=><li key={o}>{o}</li>)}</ul></div>}
 <div className="flex flex-wrap gap-2 mt-4">{briefs.map((b,i)=><button key={b.file} onClick={()=>setSel(i)} className={`px-3 py-1.5 rounded-full border text-sm ${i===sel?'bg-indigo-600 text-white':''}`}>{b.file}</button>)}</div>
 {briefs[sel]?<pre className="mt-4 whitespace-pre-wrap bg-white border rounded-xl p-5 text-sm leading-6">{briefs[sel].content}</pre>:<p className="mt-4 text-sm">No {kind||''} brief yet. Agent runs: <code>node cli/ollie.mjs {kind||'keywords'} --client {slug||'<slug>'}</code></p>}
 </div>}
