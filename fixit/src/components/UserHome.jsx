import { useState, useEffect, useRef } from "react";
import { Particles, Counter, StatusPill } from "./Shared";
import { CATEGORIES } from "./constants";
import { getProblems } from "../api";
import SearchFilter from "./SearchFilter";
import Announcements from "./Announcements";

const MAP_COLORS = { pending:"#ffe066", reviewing:"#00f5ff", "in-progress":"#c8f135", resolved:"#4ade80", rejected:"#ff4d6d" };

export default function UserHome({ problems, setProblems, setView, user, onOpenReport }) {
  const [hovPin,      setHovPin]      = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [allProblems, setAllProblems] = useState([]);
  const filtersRef = useRef({});

  const fetchProblems = async (params={}, silent=false) => {
    if (!silent) setLoading(true);
    try {
      const res = await getProblems(params);
      const data = res.data.problems || [];
      setAllProblems(data);
      setProblems(data);
    } catch (err) { console.error("Failed to load problems:", err); }
    if (!silent) setLoading(false);
  };

  useEffect(() => { fetchProblems(); }, []);

  // Poll every 10 seconds using ref to always have latest filters
  useEffect(() => {
    const t = setInterval(() => fetchProblems(filtersRef.current, true), 10000);
    return () => clearInterval(t);
  }, []);

  const handleFilter = (f) => {
    filtersRef.current = f;
    fetchProblems(f);
  };

  const resolved = allProblems.filter(p=>p.status==="resolved").length;
  const inprog   = allProblems.filter(p=>p.status==="in-progress").length;
  const pending  = allProblems.filter(p=>p.status==="pending").length;

  const lats = allProblems.map(p=>p.lat||0), lngs = allProblems.map(p=>p.lng||0);
  const minLat=Math.min(...lats)||0, maxLat=Math.max(...lats)||1;
  const minLng=Math.min(...lngs)||0, maxLng=Math.max(...lngs)||1;
  const toX=(lng)=>((lng-minLng)/(maxLng-minLng||1))*80+10;
  const toY=(lat)=>(1-(lat-minLat)/(maxLat-minLat||1))*80+10;

  return (
    <div>
      <Particles />
      <div className="noise-overlay" />

      {/* HERO */}
      <div className="hero">
        <div className="hero-grid" />
        <div className="hero-tag au">◆ CIVIC TECH PLATFORM v2.0</div>
        <div className="hero-title">
          <div className="t1 au" style={{animationDelay:".04s"}}><span className="accent">SEE</span> A</div>
          <div className="t2 au" style={{animationDelay:".1s"}}>PROBLEM?</div>
          <div className="t3 au" style={{animationDelay:".18s"}}>FIX IT.</div>
        </div>
        <p className="hero-desc au" style={{animationDelay:".26s"}}>
          Welcome back, <strong style={{color:"var(--lime)"}}>{user?.name}</strong>! Snap a photo, tag the category, and our team gets notified instantly.
        </p>
        <div className="hero-btns au" style={{animationDelay:".33s"}}>
          <button className="btn-lime" onClick={()=>setView("report")} style={{padding:"13px 32px",fontSize:12,letterSpacing:".1em"}}>
            📸 REPORT NOW
          </button>
          <button className="btn-ghost" onClick={()=>setView("profile")} style={{padding:"13px 22px",fontSize:12,letterSpacing:".1em"}}>
            👤 MY PROFILE
          </button>
        </div>
      </div>

      {/* ANNOUNCEMENTS */}
      <Announcements user={user} />

      {/* STATS */}
      <div className="stats-grid">
        {[
          {l:"TOTAL REPORTS", v:allProblems.length, c:"var(--text)",   i:"📋", d:.0 },
          {l:"PENDING",       v:pending,             c:"var(--yellow)", i:"⏳", d:.07},
          {l:"IN PROGRESS",   v:inprog,              c:"var(--lime)",   i:"⚡", d:.14},
          {l:"RESOLVED",      v:resolved,            c:"var(--green)",  i:"✅", d:.21},
        ].map((s,i)=>(
          <div key={i} className="stat-card card au" style={{animationDelay:`${s.d}s`}}>
            <div className="stat-icon">{s.i}</div>
            <div className="stat-num" style={{color:s.c}}><Counter to={s.v} dur={600+i*80}/></div>
            <div className="stat-label">{s.l}</div>
          </div>
        ))}
      </div>

      {/* MAP */}
      {allProblems.length > 0 && (
        <div className="map-section au" style={{animationDelay:".3s",marginBottom:48}}>
          <div className="section-label">◆ PROBLEM MAP</div>
          <div className="card scan map-container">
            <svg width="100%" height="100%" style={{position:"absolute",inset:0,opacity:.07}}>
              {Array.from({length:14},(_,i)=><line key={`v${i}`} x1={`${i*7.7}%`} y1="0" x2={`${i*7.7}%`} y2="100%" stroke="#c8f135" strokeWidth=".5"/>)}
              {Array.from({length:9}, (_,i)=><line key={`h${i}`} x1="0" y1={`${i*12.5}%`} x2="100%" y2={`${i*12.5}%`} stroke="#c8f135" strokeWidth=".5"/>)}
            </svg>
            <svg width="100%" height="100%" style={{position:"absolute",inset:0,opacity:.14}}>
              <line x1="0" y1="33%" x2="100%" y2="33%" stroke="#c8f135" strokeWidth="2.5"/>
              <line x1="0" y1="67%" x2="100%" y2="67%" stroke="#c8f135" strokeWidth="2.5"/>
              <line x1="28%" y1="0" x2="28%" y2="100%" stroke="#c8f135" strokeWidth="2.5"/>
              <line x1="68%" y1="0" x2="68%" y2="100%" stroke="#c8f135" strokeWidth="2.5"/>
            </svg>
            <div style={{position:"absolute",top:8,left:10,fontSize:8,color:"var(--muted)",letterSpacing:".15em"}}>N 28.62°</div>
            <div style={{position:"absolute",bottom:8,right:10,fontSize:8,color:"var(--muted)",letterSpacing:".15em"}}>E 77.21°</div>
            <div style={{position:"absolute",top:8,right:10,fontSize:8,color:"var(--lime)",letterSpacing:".15em",display:"flex",alignItems:"center",gap:5}}>
              <span className="live-dot"/>LIVE MAP
            </div>
            {allProblems.map((p,i)=>{
              const cat=CATEGORIES.find(c=>c.id===p.category);
              const col=MAP_COLORS[p.status]||"#c8f135";
              const x=toX(p.lng||0), y=toY(p.lat||0);
              const isHov=hovPin===p._id;
              return (
                <div key={p._id} onMouseEnter={()=>setHovPin(p._id)} onMouseLeave={()=>setHovPin(null)}
                  onClick={()=>onOpenReport(p._id)}
                  style={{position:"absolute",left:`${x}%`,top:`${y}%`,zIndex:isHov?10:i+1,cursor:"none"}}>
                  <div className="map-pin-dot" style={{background:col}}/>
                  {isHov&&(
                    <div style={{position:"absolute",bottom:"calc(100% + 10px)",left:"50%",transform:"translateX(-50%)",background:"var(--bg2)",border:"1px solid var(--border2)",padding:"8px 12px",whiteSpace:"nowrap",minWidth:170,zIndex:20,animation:"fadeDown .2s ease"}}>
                      <div style={{fontSize:11,fontWeight:500,marginBottom:3}}>{p.title}</div>
                      <div style={{fontSize:9,color:"var(--muted)"}}>{cat?.icon} {cat?.label}  ·  {p.location}</div>
                      <div style={{fontSize:9,color:"var(--lime)",marginTop:3}}>Click to view →</div>
                      <div style={{position:"absolute",bottom:-5,left:"50%",transform:"translateX(-50%)",width:8,height:8,background:"var(--bg2)",border:"1px solid var(--border2)",rotate:"45deg",borderTop:"none",borderLeft:"none"}}/>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{display:"flex",gap:16,marginTop:10,flexWrap:"wrap"}}>
            {Object.entries(MAP_COLORS).map(([k,v])=>(
              <div key={k} style={{display:"flex",alignItems:"center",gap:5,fontSize:9,color:"var(--soft)",letterSpacing:".1em"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:v}}/>
                {k.toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEED */}
      <div id="feed">
        <div className="feed-header">
          <div className="section-label" style={{margin:0}}>◆ LIVE REPORT FEED</div>
          <div style={{fontSize:9,color:"var(--muted)",display:"flex",alignItems:"center",gap:6}}>
            <span className="live-dot"/>LIVE · {problems.length} reports
          </div>
        </div>
        <div style={{marginTop:14}}>
          <SearchFilter onFilter={handleFilter}/>
        </div>
        {loading ? (
          <div style={{padding:"40px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
            <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:20,height:20}}/>
            <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading reports…</div>
          </div>
        ) : problems.length === 0 ? (
          <div style={{padding:"60px 20px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
            <div style={{fontSize:40,marginBottom:12}}>📭</div>
            <div style={{color:"var(--muted)",fontSize:13}}>No reports found. Try different filters!</div>
            <button className="btn-lime" onClick={()=>setView("report")} style={{marginTop:16,padding:"10px 24px",fontSize:12}}>📸 REPORT NOW</button>
          </div>
        ) : (
          <div className="feed-list">
            {problems.map((p,i)=>{
              const cat=CATEGORIES.find(c=>c.id===p.category);
              return (
                <div key={p._id} className="feed-row au" style={{animationDelay:`${i*.055}s`,cursor:"none"}}
                  onClick={()=>onOpenReport(p._id)}>
                  <div className="feed-icon" style={{background:`${cat?.color}18`}}>{cat?.icon}</div>
                  <div className="feed-info">
                    <div className="feed-title">{p.title}</div>
                    <div className="feed-meta">
                      📍 {p.location||"N/A"}  ·  {p.createdAt?.split("T")[0]}  ·  {p.submittedBy?.name||"Anonymous"}
                      {p.upvotes?.length>0 && <span style={{marginLeft:8,color:"var(--lime)"}}>👍 {p.upvotes.length}</span>}
                      {p.comments?.length>0 && <span style={{marginLeft:8,color:"var(--soft)"}}>💬 {p.comments.length}</span>}
                    </div>
                  </div>
                  <div className="feed-badges">
                    {p.priority==="high"&&<span className="pill" style={{border:"1px solid #ff4d6d44",color:"#ff4d6d",background:"#ff4d6d10"}}>HIGH</span>}
                    <StatusPill status={p.status}/>
                    <span style={{fontSize:10,color:"var(--muted)"}}>→</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}