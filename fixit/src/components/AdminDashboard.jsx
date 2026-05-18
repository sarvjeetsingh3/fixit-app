import { useState, useEffect } from "react";
import { StatusPill } from "./Shared";
import { CATEGORIES, STATUS } from "./constants";
import { getProblems, updateStatus, deleteProblem, assignProblem, unassignProblem, getTechnicians } from "../api";

function DonutChart({ data }) {
  const total = data.reduce((s,d)=>s+d.value,0)||1;
  let offset = 0;
  const r=52, cx=60, cy=60, circ=2*Math.PI*r;
  return (
    <div className="donut-wrap">
      <svg width="120" height="120" style={{flexShrink:0}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg4)" strokeWidth="12"/>
        {data.map((d,i)=>{
          const pct=d.value/total, dash=pct*circ, gap=circ-dash, rot=offset*360-90;
          offset+=pct;
          return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={d.color} strokeWidth="12"
            strokeDasharray={`${dash} ${gap}`} style={{transformOrigin:`${cx}px ${cy}px`,transform:`rotate(${rot}deg)`,transition:"stroke-dasharray .8s"}}/>;
        })}
        <text x={cx} y={cy-4} textAnchor="middle" fill="var(--text)" fontSize="18" fontFamily="var(--font-display)">{total}</text>
        <text x={cx} y={cy+12} textAnchor="middle" fill="var(--muted)" fontSize="8" letterSpacing="1">TOTAL</text>
      </svg>
      <div className="donut-legend">
        {data.map((d,i)=>(
          <div key={i} className="legend-item">
            <div className="legend-dot" style={{background:d.color}}/>
            <span>{d.label}</span>
            <span className="legend-pct">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data }) {
  const max=Math.max(...data.map(d=>d.value),1);
  return (
    <div className="bar-chart">
      {data.map((d,i)=>(
        <div key={i} className="bar-row">
          <div className="bar-label">{d.label}</div>
          <div className="bar-track"><div className="bar-fill" style={{width:`${(d.value/max)*100}%`,background:d.color}}/></div>
          <div className="bar-val">{d.value}</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard({ user, setView }) {
  const [problems,     setProblems]     = useState([]);
  const [sel,          setSel]          = useState(null);
  const [filt,         setFilt]         = useState("all");
  const [search,       setSearch]       = useState("");
  const [ai,           setAi]           = useState(null);
  const [aiLoad,       setAiLoad]       = useState(false);
  const [note,         setNote]         = useState("");
  const [saving,       setSaving]       = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [technicians,  setTechnicians]  = useState([]);
  const [assigning,    setAssigning]    = useState(false);
  const [selectedTech, setSelectedTech] = useState("");

  const fetchProblems = async (silent=false) => {
    if (!silent) setLoading(true);
    try {
      const params = {};
      if (filt !== "all") params.status = filt;
      if (search) params.search = search;
      const res = await getProblems(params);
      setProblems(res.data.problems || []);
    } catch (err) { console.error(err); }
    if (!silent) setLoading(false);
  };

  const fetchTechnicians = async () => {
    try {
      const res = await getTechnicians();
      setTechnicians(res.data || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchProblems(); fetchTechnicians(); }, [filt, search]);
  useEffect(() => {
    const t = setInterval(() => fetchProblems(true), 8000);
    return () => clearInterval(t);
  }, [filt, search]);

  const open = (p) => {
    setSel(p);
    setNote(p.adminNote || "");
    setAi(null);
    setSelectedTech(p.assignedTo?._id || "");
  };

  const analyze = async () => {
    if (!sel) return;
    setAiLoad(true); setAi(null);
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`Admin tool. Problem: "${sel.title}". Desc: "${sel.description}". Category: ${sel.category}. Status: ${sel.status}. JSON only: {"priority":"low|medium|high|critical","eta":number,"action":"max 15 words","note":"max 25 word suggested admin note"}`}]})});
      const d = await r.json();
      const txt = d.content?.map(b=>b.text||"").join("")||"";
      setAi(JSON.parse(txt.replace(/```json|```/g,"").trim()));
    } catch { setAi({action:"AI analysis unavailable."}); }
    setAiLoad(false);
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!sel || saving) return;
    setSaving(true);
    const prevSel = sel;
    const optimistic = { ...sel, status: newStatus };
    setSel(optimistic);
    setProblems(prev => prev.map(p => p._id === sel._id ? optimistic : p));
    try {
      const res = await updateStatus(sel._id, { status: newStatus, adminNote: note });
      setSel(res.data);
      setProblems(prev => prev.map(p => p._id === res.data._id ? res.data : p));
    } catch (err) {
      console.error(err);
      setSel(prevSel);
      setProblems(prev => prev.map(p => p._id === prevSel._id ? prevSel : p));
    }
    setSaving(false);
  };

  const handleSaveNote = async () => {
    if (!sel || saving) return;
    setSaving(true);
    try {
      const res = await updateStatus(sel._id, { status: sel.status, adminNote: note });
      setSel(res.data);
      setProblems(prev => prev.map(p => p._id === res.data._id ? res.data : p));
    } catch (err) { console.error(err); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await deleteProblem(id);
      setProblems(prev => prev.filter(p => p._id !== id));
      if (sel?._id === id) setSel(null);
    } catch (err) { console.error(err); }
  };

  const handleAssign = async () => {
    if (!sel || !selectedTech || assigning) return;
    setAssigning(true);
    try {
      const res = await assignProblem(sel._id, selectedTech);
      setSel(res.data);
      setProblems(prev => prev.map(p => p._id === res.data._id ? res.data : p));
    } catch (err) { console.error(err); }
    setAssigning(false);
  };

  const handleUnassign = async () => {
    if (!sel || assigning) return;
    setAssigning(true);
    try {
      const res = await unassignProblem(sel._id);
      setSel({ ...res.data, assignedTo: null });
      setSelectedTech("");
      setProblems(prev => prev.map(p => p._id === res.data._id ? { ...res.data, assignedTo: null } : p));
    } catch (err) { console.error(err); }
    setAssigning(false);
  };

  const counts     = Object.fromEntries(Object.keys(STATUS).map(s=>[s,problems.filter(p=>p.status===s).length]));
  const catCounts  = CATEGORIES.map(c=>({label:c.label, value:problems.filter(p=>p.category===c.id).length, color:c.color}));
  const statusData = Object.entries(STATUS).map(([k,v])=>({label:v.label, value:counts[k]||0, color:v.color}));

  return (
    <div className="admin-wrap">
      <div className="admin-header au">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <div>
            <div className="section-label">◆ ADMIN CONTROL CENTER</div>
            <div className="admin-title">PROBLEM <span style={{color:"var(--lime)"}}>DASHBOARD</span></div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
            <button className="btn-ghost" onClick={()=>setView("users")} style={{padding:"8px 16px",fontSize:10,letterSpacing:".1em"}}>
              👥 MANAGE USERS
            </button>
            <span className="live-dot"/>
            <span style={{fontSize:10,color:"var(--muted)"}}>AUTO-REFRESH</span>
            <button className="btn-ghost" onClick={()=>fetchProblems(false)} style={{padding:"6px 14px",fontSize:10,letterSpacing:".1em"}}>↻ REFRESH</button>
          </div>
        </div>
      </div>

      <div className="charts-grid au" style={{animationDelay:".05s"}}>
        <div className="card chart-card"><div className="chart-title">◆ REPORTS BY CATEGORY</div><BarChart data={catCounts}/></div>
        <div className="card chart-card"><div className="chart-title">◆ STATUS BREAKDOWN</div><DonutChart data={statusData}/></div>
      </div>

      <div style={{marginBottom:12}}>
        <input className="input" style={{padding:"11px 14px",fontSize:12}} placeholder="🔍 Search reports…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>

      <div className="filter-bar au" style={{animationDelay:".1s"}}>
        <button className={`filter-btn ${filt==="all"?"active":""}`} onClick={()=>setFilt("all")}>ALL ({problems.length})</button>
        {Object.entries(STATUS).map(([k,v])=>(
          <button key={k} className={`filter-btn ${filt===k?"status-active":""}`} style={{"--c":v.color}} onClick={()=>setFilt(filt===k?"all":k)}>
            {v.label.toUpperCase()} ({counts[k]||0})
          </button>
        ))}
      </div>

      <div className={`admin-grid ${sel?"with-panel":""}`}>
        <div style={{display:"flex",flexDirection:"column",gap:1,background:"var(--border)"}}>
          {loading ? (
            <div style={{padding:"40px",textAlign:"center",background:"var(--bg2)"}}>
              <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:20,height:20}}/>
              <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading…</div>
            </div>
          ) : problems.length===0 ? (
            <div style={{padding:"50px",textAlign:"center",background:"var(--bg2)",color:"var(--muted)",fontSize:12}}>
              <div style={{fontSize:32,marginBottom:12}}>🎉</div>No reports!
            </div>
          ) : problems.map((p,i)=>{
            const cat=CATEGORIES.find(c=>c.id===p.category);
            const isActive=sel?._id===p._id;
            return (
              <div key={p._id} className={`prob-row ${isActive?"active":""}`} onClick={()=>open(p)}>
                <div className="prob-icon">{cat?.icon}</div>
                <div className="prob-info">
                  <div className="prob-title">{p.title}</div>
                  <div className="prob-meta">
                    {p.submittedBy?.name||"User"}  ·  {p.createdAt?.split("T")[0]}
                    {p.location&&`  ·  📍 ${p.location}`}
                    {p.assignedTo && <span style={{color:"var(--purple)",marginLeft:6}}>🔧 {p.assignedTo.name}</span>}
                  </div>
                </div>
                <div className="prob-badges">
                  {p.priority==="high"&&<span className="pill" style={{border:"1px solid #ff4d6d44",color:"#ff4d6d",background:"#ff4d6d10"}}>HIGH</span>}
                  {!p.assignedTo && p.status !== "resolved" && p.status !== "rejected" &&
                    <span className="pill" style={{border:"1px solid var(--muted)",color:"var(--muted)",fontSize:8}}>UNASSIGNED</span>
                  }
                  <StatusPill status={p.status}/>
                  <button onClick={e=>{e.stopPropagation();handleDelete(p._id);}}
                    style={{background:"none",border:"1px solid var(--border)",color:"var(--muted)",fontSize:10,padding:"3px 8px",cursor:"none",transition:"color .2s"}}
                    onMouseEnter={e=>e.target.style.color="#ff4d6d"}
                    onMouseLeave={e=>e.target.style.color="var(--muted)"}>✕</button>
                </div>
              </div>
            );
          })}
        </div>

        {sel && (
          <div className="detail-panel asi">
            <div className="card scan">
              <div className="detail-header">
                <div className="section-label" style={{margin:0}}>◆ PROBLEM DETAIL</div>
                <button onClick={()=>setSel(null)} style={{background:"none",border:"none",color:"var(--muted)",cursor:"none",fontSize:14}}>✕</button>
              </div>
              <div className="detail-body">
                <div style={{fontSize:15,fontWeight:600,marginBottom:8}}>{sel.title}</div>
                <div style={{marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:10,color:"var(--muted)"}}>STATUS:</span>
                  <StatusPill status={sel.status}/>
                </div>
                <div className="meta-grid">
                  {[["BY",sel.submittedBy?.name||"User"],["DATE",sel.createdAt?.split("T")[0]],["CATEGORY",CATEGORIES.find(c=>c.id===sel.category)?.label],["LOCATION",sel.location||"N/A"]].map(([k,v])=>(
                    <div key={k} className="meta-item"><div className="meta-key">{k}</div><div className="meta-val">{v}</div></div>
                  ))}
                </div>
                {sel.description&&<div className="desc-box"><div className="meta-key" style={{marginBottom:6}}>DESCRIPTION</div><p className="desc-text">{sel.description}</p></div>}
                {sel.image&&<img src={sel.image} alt="" style={{width:"100%",maxHeight:150,objectFit:"cover",marginBottom:14,border:"1px solid var(--border)"}}/>}

                {/* ── ASSIGN TO TECHNICIAN ── */}
                <div style={{marginBottom:14,padding:"12px",border:"1px solid var(--purple)44",background:"rgba(167,139,250,.05)"}}>
                  <div className="section-label" style={{marginBottom:8,color:"var(--purple)"}}>🔧 ASSIGN TO TECHNICIAN</div>

                  {/* Currently assigned */}
                  {sel.assignedTo ? (
                    <div style={{marginBottom:8}}>
                      <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>CURRENTLY ASSIGNED TO</div>
                      <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",background:"rgba(167,139,250,.1)",border:"1px solid var(--purple)44"}}>
                        <div style={{width:24,height:24,background:"var(--purple)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff",flexShrink:0}}>
                          {sel.assignedTo.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:11,fontWeight:500,color:"var(--purple)"}}>{sel.assignedTo.name}</div>
                          <div style={{fontSize:9,color:"var(--muted)"}}>{sel.assignedTo.email}</div>
                        </div>
                        <button onClick={handleUnassign} disabled={assigning}
                          style={{background:"none",border:"1px solid var(--border)",color:"var(--muted)",fontSize:9,padding:"3px 8px",cursor:"none",transition:"color .2s"}}
                          onMouseEnter={e=>e.target.style.color="var(--coral)"}
                          onMouseLeave={e=>e.target.style.color="var(--muted)"}>
                          {assigning ? "…" : "✕ REMOVE"}
                        </button>
                      </div>
                      {sel.assignedAt && <div style={{fontSize:9,color:"var(--muted)",marginTop:4}}>Assigned {new Date(sel.assignedAt).toLocaleDateString()}</div>}
                    </div>
                  ) : (
                    <div style={{fontSize:10,color:"var(--muted)",marginBottom:8,padding:"6px 10px",background:"var(--bg3)",border:"1px dashed var(--border)"}}>
                      ⚠ Not assigned yet
                    </div>
                  )}

                  {/* Assign dropdown */}
                  {technicians.length === 0 ? (
                    <div style={{fontSize:10,color:"var(--muted)"}}>No technicians registered yet.</div>
                  ) : (
                    <div style={{display:"flex",gap:6}}>
                      <select
                        value={selectedTech}
                        onChange={e => setSelectedTech(e.target.value)}
                        className="input"
                        style={{padding:"8px 10px",fontSize:11,flex:1,cursor:"none"}}>
                        <option value="">Select technician…</option>
                        {technicians.map(t => (
                          <option key={t._id} value={t._id}>
                            {t.name} ({t.jobsAssigned || 0} jobs)
                          </option>
                        ))}
                      </select>
                      <button className="btn-ghost" onClick={handleAssign}
                        disabled={!selectedTech || assigning}
                        style={{padding:"8px 12px",fontSize:10,letterSpacing:".08em",borderColor:"var(--purple)",color:"var(--purple)",flexShrink:0}}>
                        {assigning ? <div className="spinner" style={{borderColor:"var(--purple)",borderTopColor:"transparent"}}/> : "ASSIGN →"}
                      </button>
                    </div>
                  )}
                </div>

                <button className="btn-ghost" onClick={analyze} disabled={aiLoad}
                  style={{width:"100%",padding:"10px",fontSize:10,letterSpacing:".12em",marginBottom:10,display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
                  {aiLoad?<><div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent"}}/>ANALYZING…</>:"✦ RUN AI ANALYSIS"}
                </button>
                {ai&&(
                  <div className="ai-box">
                    <div className="section-label" style={{marginBottom:8}}>✦ AI RECOMMENDATION</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:8}}>
                      {ai.priority&&<div style={{fontSize:10}}><span style={{color:"var(--muted)"}}>PRIORITY  </span><span style={{color:"var(--lime)",fontWeight:500}}>{ai.priority.toUpperCase()}</span></div>}
                      {ai.eta&&<div style={{fontSize:10}}><span style={{color:"var(--muted)"}}>ETA  </span><span style={{color:"var(--lime)",fontWeight:500}}>{ai.eta}d</span></div>}
                    </div>
                    {ai.action&&<p style={{fontSize:11,color:"var(--soft)",lineHeight:1.6,marginBottom:8,fontFamily:"var(--font-body)"}}>{ai.action}</p>}
                    {ai.note&&<button className="btn-ghost" onClick={()=>setNote(ai.note)} style={{padding:"5px 12px",fontSize:10}}>USE NOTE ↗</button>}
                  </div>
                )}

                <div className="note-area">
                  <div className="meta-key" style={{marginBottom:7}}>ADMIN NOTE</div>
                  <textarea className="input" style={{padding:"10px 12px",minHeight:64,resize:"vertical",fontSize:11}} placeholder="Internal notes…" value={note} onChange={e=>setNote(e.target.value)}/>
                  <button className="btn-ghost" onClick={handleSaveNote} disabled={saving} style={{marginTop:6,width:"100%",padding:"9px",fontSize:10,letterSpacing:".1em"}}>
                    {saving?"SAVING…":"SAVE NOTE"}
                  </button>
                </div>

                <div className="meta-key" style={{marginBottom:8}}>UPDATE STATUS</div>
                <div className="status-grid">
                  {Object.entries(STATUS).map(([k,v])=>(
                    <button key={k} className={`status-btn ${sel.status===k?"active":""}`}
                      style={{"--c":v.color}} onClick={()=>handleUpdateStatus(k)} disabled={saving}>
                      <span className="dot" style={{background:v.color,animation:sel.status===k?"pulse 1.5s ease infinite":"none"}}/>
                      {v.label.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}