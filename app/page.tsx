'use client';

import { useMemo, useState } from 'react';

type Story = { id:number; headline:string; category:string; source:string; published:string; status:string; url:string; summary:string };
const seed: Story[] = [
 {id:1,headline:"AMC reviews civic works and public services in Ahmedabad",category:"Ahmedabad",source:"News Radar sample",published:"Today · 10:15",status:"To Cover",url:"#",summary:"Sample placeholder story. Connect feeds to replace this item."},
 {id:2,headline:"Gujarat authorities issue public advisory amid changing weather",category:"Gujarat",source:"News Radar sample",published:"Today · 09:40",status:"Verify",url:"#",summary:"Sample placeholder story. Connect feeds to replace this item."},
 {id:3,headline:"India: key policy developments and national updates",category:"India",source:"News Radar sample",published:"Today · 08:55",status:"Assigned",url:"#",summary:"Sample placeholder story. Connect feeds to replace this item."},
 {id:4,headline:"Business and market developments to track today",category:"Business",source:"News Radar sample",published:"Today · 08:20",status:"To Cover",url:"#",summary:"Sample placeholder story. Connect feeds to replace this item."},
 {id:5,headline:"Sports update: major match and team developments",category:"Sports",source:"News Radar sample",published:"Yesterday · 21:10",status:"Ignore",url:"#",summary:"Sample placeholder story. Connect feeds to replace this item."}
];
const categories=["All","Gujarat","Ahmedabad","India","World","Politics","Business","Natural Calamities","Crime","Sports","Health","Technology","Entertainment","NRI"];
const statuses=["To Cover","Assigned","Covered","Ignore","Verify"];
export default function Home(){
 const [stories,setStories]=useState(seed); const [category,setCategory]=useState("All"); const [status,setStatus]=useState("All statuses"); const [search,setSearch]=useState("");
 const visible=useMemo(()=>stories.filter(s=>(category==="All"||s.category===category)&&(status==="All statuses"||s.status===status)&&(`${s.headline} ${s.source} ${s.summary}`.toLowerCase().includes(search.toLowerCase()))),[stories,category,status,search]);
 const counts=statuses.map(s=>({label:s,count:stories.filter(x=>x.status===s).length}));
 function update(id:number,next:string){setStories(prev=>prev.map(s=>s.id===id?{...s,status:next}:s));}
 return <main className="shell">
  <header className="top"><div><div className="eyebrow">GUJARAT SAMACHAR · NEWSROOM</div><h1>News Radar</h1><p>Track developing stories. Assign coverage. Keep the desk aligned.</p></div><div className="live"><span/> DASHBOARD PREVIEW</div></header>
  <section className="stats">{counts.map(c=><div className="stat" key={c.label}><small>{c.label.toUpperCase()}</small><strong>{c.count}</strong></div>)}</section>
  <section className="toolbar"><input placeholder="Search headlines, sources…" value={search} onChange={e=>setSearch(e.target.value)}/><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></section>
  <section className="stories"><div className="sectionhead"><h2>Incoming stories</h2><span>{visible.length} items</span></div>
   {visible.map(s=><article className="story" key={s.id}><div className="storymain"><div className="meta"><b>{s.category}</b><span>{s.source}</span><span>{s.published}</span></div><h3>{s.headline}</h3><p>{s.summary}</p><a href={s.url} target="_blank" rel="noreferrer">Open source ↗</a></div><div className="workflow"><label>Desk status</label><select value={s.status} onChange={e=>update(s.id,e.target.value)}>{statuses.map(x=><option key={x}>{x}</option>)}</select></div></article>)}
   {visible.length===0&&<div className="empty">No stories match these filters.</div>}
  </section><footer>Starter preview · Sample stories only · Live feeds, shared sign-in and database persistence require setup.</footer>
 </main>;
}
