import { useState } from "react";
import { CATEGORIES, STATUS } from "./constants";

export default function SearchFilter({ onFilter }) {
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("");
  const [status,   setStatus]   = useState("");
  const [priority, setPriority] = useState("");
  const [open,     setOpen]     = useState(false);

  const apply = (s=search, c=category, st=status, p=priority) => {
    onFilter({ search:s, category:c, status:st, priority:p });
  };

  const reset = () => {
    setSearch(""); setCategory(""); setStatus(""); setPriority("");
    onFilter({ search:"", category:"", status:"", priority:"" });
  };

  const hasFilters = category || status || priority;

  return (
    <div style={{marginBottom:28}}>
      {/* SEARCH BAR */}
      <div style={{display:"flex",gap:8,marginBottom:8}}>
        <div style={{position:"relative",flex:1}}>
          <input className="input" style={{padding:"11px 14px 11px 38px",fontSize:12}}
            placeholder="🔍 Search reports by title, location or description…"
            value={search} onChange={e=>{ setSearch(e.target.value); apply(e.target.value); }}/>
          <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:14,pointerEvents:"none"}}>🔍</div>
        </div>
        <button className={`btn-ghost ${hasFilters?"":""}`} onClick={()=>setOpen(!open)}
          style={{padding:"11px 16px",fontSize:11,letterSpacing:".1em",position:"relative",borderColor:hasFilters?"var(--lime)":"var(--border)",color:hasFilters?"var(--lime)":"var(--soft)"}}>
          ⚙ FILTER {hasFilters && <span style={{marginLeft:4,background:"var(--lime)",color:"#000",borderRadius:"50%",width:16,height:16,fontSize:9,display:"inline-flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{[category,status,priority].filter(Boolean).length}</span>}
        </button>
        {hasFilters && (
          <button className="btn-ghost" onClick={reset} style={{padding:"11px 14px",fontSize:11,letterSpacing:".1em",color:"var(--coral)",borderColor:"rgba(255,77,109,.3)"}}>
            ✕ CLEAR
          </button>
        )}
      </div>

      {/* FILTER PANEL */}
      {open && (
        <div className="card af" style={{padding:16,display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
          {/* CATEGORY */}
          <div>
            <div className="section-label" style={{marginBottom:6}}>CATEGORY</div>
            <div style={{display:"flex",flexDirection:"column",gap:3}}>
              <button onClick={()=>{ setCategory(""); apply(search,"",status,priority); }}
                style={{padding:"6px 10px",background:!category?"rgba(200,241,53,.12)":"var(--bg3)",border:`1px solid ${!category?"var(--lime)":"var(--border)"}`,color:!category?"var(--lime)":"var(--muted)",fontSize:10,letterSpacing:".08em",cursor:"none",transition:"all .15s",textAlign:"left"}}>
                ALL
              </button>
              {CATEGORIES.map(c=>(
                <button key={c.id} onClick={()=>{ setCategory(c.id); apply(search,c.id,status,priority); }}
                  style={{padding:"6px 10px",background:category===c.id?`${c.color}18`:"var(--bg3)",border:`1px solid ${category===c.id?c.color:"var(--border)"}`,color:category===c.id?c.color:"var(--muted)",fontSize:10,letterSpacing:".08em",cursor:"none",transition:"all .15s",textAlign:"left",display:"flex",alignItems:"center",gap:6}}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* STATUS */}
          <div>
            <div className="section-label" style={{marginBottom:6}}>STATUS</div>
            <div style={{display:"flex",flexDirection:"column",gap:3}}>
              <button onClick={()=>{ setStatus(""); apply(search,category,"",priority); }}
                style={{padding:"6px 10px",background:!status?"rgba(200,241,53,.12)":"var(--bg3)",border:`1px solid ${!status?"var(--lime)":"var(--border)"}`,color:!status?"var(--lime)":"var(--muted)",fontSize:10,letterSpacing:".08em",cursor:"none",transition:"all .15s",textAlign:"left"}}>
                ALL
              </button>
              {Object.entries(STATUS).map(([k,v])=>(
                <button key={k} onClick={()=>{ setStatus(k); apply(search,category,k,priority); }}
                  style={{padding:"6px 10px",background:status===k?`${v.color}18`:"var(--bg3)",border:`1px solid ${status===k?v.color:"var(--border)"}`,color:status===k?v.color:"var(--muted)",fontSize:10,letterSpacing:".08em",cursor:"none",transition:"all .15s",textAlign:"left",display:"flex",alignItems:"center",gap:6}}>
                  <span style={{width:6,height:6,borderRadius:"50%",background:v.color,display:"inline-block"}}/>
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* PRIORITY */}
          <div>
            <div className="section-label" style={{marginBottom:6}}>PRIORITY</div>
            <div style={{display:"flex",flexDirection:"column",gap:3}}>
              {[["","ALL","var(--lime)"],["low","Low","#4ade80"],["medium","Medium","#ffe066"],["high","High","#ff4d6d"]].map(([val,label,color])=>(
                <button key={val} onClick={()=>{ setPriority(val); apply(search,category,status,val); }}
                  style={{padding:"6px 10px",background:priority===val?`${color}18`:"var(--bg3)",border:`1px solid ${priority===val?color:"var(--border)"}`,color:priority===val?color:"var(--muted)",fontSize:10,letterSpacing:".08em",cursor:"none",transition:"all .15s",textAlign:"left"}}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}