import { useState, useEffect } from "react";
import { getProfile, updateProfile } from "../api";
import { CATEGORIES, STATUS } from "./constants";
import { StatusPill } from "./Shared";

export default function ProfilePage({ user, setView }) {
  const [profile,  setProfile]  = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [editing,  setEditing]  = useState(false);
  const [name,     setName]     = useState("");
  const [saving,   setSaving]   = useState(false);
  const [activeTab,setActiveTab]= useState("all");

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await getProfile();
      setProfile(res.data.user);
      setProblems(res.data.problems || []);
      setName(res.data.user.name);
    } catch (err) { console.error("Failed to load profile:", err); }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateProfile({ name });
      setProfile(res.data);
      setEditing(false);
    } catch (err) { console.error("Failed to update:", err); }
    setSaving(false);
  };

  const isTechnician = user?.role === "technician";

  // Stats — different for technician vs user
  const stats = isTechnician ? {
    total:      problems.length,
    pending:    problems.filter(p => p.status === "pending" || p.status === "reviewing").length,
    inProgress: problems.filter(p => p.status === "in-progress").length,
    resolved:   problems.filter(p => p.status === "resolved").length,
  } : {
    total:      problems.length,
    pending:    problems.filter(p=>p.status==="pending").length,
    inProgress: problems.filter(p=>p.status==="in-progress").length,
    resolved:   problems.filter(p=>p.status==="resolved").length,
  };

  const filtered = activeTab === "all" ? problems : problems.filter(p => {
    if (activeTab === "pending") return p.status === "pending" || p.status === "reviewing";
    return p.status === activeTab;
  });

  const roleColor = user?.role === "admin" ? "var(--lime)" : user?.role === "technician" ? "var(--purple)" : "var(--cyan)";

  if (loading) return (
    <div style={{padding:"80px 20px",textAlign:"center"}}>
      <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:24,height:24}}/>
      <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading profile…</div>
    </div>
  );

  return (
    <div style={{paddingTop:40,maxWidth:900,margin:"0 auto",animation:"fadeUp .5s ease"}}>
      <button className="btn-ghost" onClick={()=>setView(user?.role==="technician"?"technician":user?.role==="admin"?"admin":"home")}
        style={{padding:"7px 18px",fontSize:11,marginBottom:32}}>← BACK</button>

      {/* PROFILE CARD */}
      <div className="card scan" style={{padding:0,marginBottom:20,overflow:"hidden"}}>
        <div style={{background:"linear-gradient(135deg,var(--bg3),var(--bg4))",padding:"28px 24px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}}>
          {/* AVATAR */}
          <div style={{width:72,height:72,background:roleColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,fontWeight:700,color:"#000",flexShrink:0,position:"relative"}}>
            {profile?.name?.charAt(0).toUpperCase()}
            <div style={{position:"absolute",bottom:-4,right:-4,width:18,height:18,background:roleColor,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"#000",fontWeight:700}}>
              {user?.role==="admin"?"A":user?.role==="technician"?"T":"U"}
            </div>
          </div>

          {/* INFO */}
          <div style={{flex:1}}>
            {editing ? (
              <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:4}}>
                <input className="input" style={{padding:"8px 12px",fontSize:14,maxWidth:240}} value={name} onChange={e=>setName(e.target.value)}/>
                <button className="btn-lime" onClick={handleSave} disabled={saving} style={{padding:"8px 16px",fontSize:11}}>{saving?"…":"SAVE"}</button>
                <button className="btn-ghost" onClick={()=>setEditing(false)} style={{padding:"8px 12px",fontSize:11}}>CANCEL</button>
              </div>
            ) : (
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
                <div style={{fontFamily:"var(--font-display)",fontSize:28,letterSpacing:".02em"}}>{profile?.name}</div>
                <button className="btn-ghost" onClick={()=>setEditing(true)} style={{padding:"4px 10px",fontSize:9,letterSpacing:".1em"}}>EDIT</button>
              </div>
            )}
            <div style={{fontSize:12,color:"var(--soft)"}}>{profile?.email}</div>
            <div style={{marginTop:6,display:"flex",gap:8,flexWrap:"wrap"}}>
              <span className="pill" style={{border:`1px solid ${roleColor}44`,color:roleColor,background:`${roleColor}18`,fontSize:9}}>
                {profile?.role?.toUpperCase()}
              </span>
              <span style={{fontSize:11,color:"var(--muted)"}}>
                Joined {new Date(profile?.createdAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}
              </span>
            </div>
          </div>

          {/* QUICK STATS */}
          <div style={{display:"flex",gap:1,background:"var(--border)"}}>
            {isTechnician ? [
              {l:"ASSIGNED",   v:stats.total,      c:roleColor},
              {l:"COMPLETED",  v:stats.resolved,   c:"var(--green)"},
              {l:"IN PROGRESS",v:stats.inProgress, c:"var(--lime)"},
            ].map((s,i)=>(
              <div key={i} style={{padding:"12px 20px",background:"var(--bg2)",textAlign:"center",minWidth:80}}>
                <div style={{fontFamily:"var(--font-display)",fontSize:28,color:s.c,lineHeight:1}}>{s.v}</div>
                <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".15em",marginTop:3}}>{s.l}</div>
              </div>
            )) : [
              {l:"REPORTS",  v:stats.total,    c:"var(--text)"},
              {l:"RESOLVED", v:stats.resolved, c:"var(--green)"},
              {l:"PENDING",  v:stats.pending,  c:"var(--yellow)"},
            ].map((s,i)=>(
              <div key={i} style={{padding:"12px 20px",background:"var(--bg2)",textAlign:"center",minWidth:80}}>
                <div style={{fontFamily:"var(--font-display)",fontSize:28,color:s.c,lineHeight:1}}>{s.v}</div>
                <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".15em",marginTop:3}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* JOBS / REPORTS LIST */}
      <div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div className="section-label" style={{margin:0}}>
            ◆ {isTechnician ? "MY ASSIGNED JOBS" : "MY REPORTS"}
          </div>
          {!isTechnician && (
            <button className="btn-lime" onClick={()=>setView("report")} style={{padding:"8px 16px",fontSize:10,letterSpacing:".1em"}}>
              + NEW REPORT
            </button>
          )}
        </div>

        {/* TAB FILTER */}
        <div style={{display:"flex",gap:1,background:"var(--border)",marginBottom:12,overflowX:"auto"}}>
          {[
            {k:"all",         l:`All (${stats.total})`},
            {k:"pending",     l:`${isTechnician?"Pending":"Pending"} (${stats.pending})`},
            {k:"in-progress", l:`In Progress (${stats.inProgress})`},
            {k:"resolved",    l:`${isTechnician?"Completed":"Resolved"} (${stats.resolved})`},
          ].map(t=>(
            <button key={t.k} onClick={()=>setActiveTab(t.k)}
              style={{padding:"9px 16px",background:activeTab===t.k?roleColor:"var(--bg2)",color:activeTab===t.k?"#000":"var(--muted)",border:"none",fontSize:9,letterSpacing:".1em",cursor:"none",whiteSpace:"nowrap",transition:"all .15s"}}>
              {t.l.toUpperCase()}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{padding:"50px 20px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
            <div style={{fontSize:36,marginBottom:12}}>{isTechnician?"🔧":"📭"}</div>
            <div style={{color:"var(--muted)",fontSize:13}}>
              {isTechnician ? "No jobs in this category." : "No reports in this category yet."}
            </div>
            {!isTechnician && (
              <button className="btn-lime" onClick={()=>setView("report")} style={{marginTop:16,padding:"10px 24px",fontSize:12}}>
                📸 REPORT A PROBLEM
              </button>
            )}
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:1,background:"var(--border)"}}>
            {filtered.map((p,i)=>{
              const cat = CATEGORIES.find(c=>c.id===p.category);
              return (
                <div key={p._id} className="card au" style={{padding:"16px 18px",borderRadius:0,border:"none",display:"flex",alignItems:"center",gap:14,animationDelay:`${i*.05}s`}}>
                  <div style={{width:34,height:34,background:`${cat?.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{cat?.icon}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:3}}>{p.title}</div>
                    <div style={{fontSize:10,color:"var(--muted)"}}>
                      📍 {p.location||"No location"}  ·  {p.createdAt?.split("T")[0]}
                      {isTechnician && p.submittedBy?.name && <span style={{marginLeft:8}}>👤 {p.submittedBy.name}</span>}
                      {!isTechnician && p.adminNote && <span style={{color:"var(--lime)",marginLeft:8}}>💬 {p.adminNote}</span>}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:6,alignItems:"center",flexShrink:0}}>
                    {p.priority==="high"&&<span className="pill" style={{border:"1px solid #ff4d6d44",color:"#ff4d6d",background:"#ff4d6d10"}}>HIGH</span>}
                    <StatusPill status={p.status}/>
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