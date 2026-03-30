import { useState, useEffect } from "react";
import { getAnnouncements, getAllAnnouncements, createAnnouncement, toggleAnnouncement, deleteAnnouncement } from "../api";

const TYPE_CONFIG = {
  info:    { color:"#00f5ff", bg:"rgba(0,245,255,.08)",   icon:"ℹ",  label:"INFO"    },
  warning: { color:"#ffe066", bg:"rgba(255,224,102,.08)", icon:"⚠",  label:"WARNING" },
  success: { color:"#4ade80", bg:"rgba(74,222,128,.08)",  icon:"✅", label:"SUCCESS" },
  urgent:  { color:"#ff4d6d", bg:"rgba(255,77,109,.08)",  icon:"🚨", label:"URGENT"  },
};

export default function Announcements({ user }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [dismissed, setDismissed] = useState(() => JSON.parse(localStorage.getItem("fixit_dismissed") || "[]"));
  const [form,    setForm]    = useState({ title:"", message:"", type:"info" });
  const [posting, setPosting] = useState(false);

  const fetchAnnouncements = async (silent=false) => {
    if (!silent) setLoading(true);
    try {
      const res = user?.role === "admin"
        ? await getAllAnnouncements()
        : await getAnnouncements();
      setAnnouncements(res.data);
    } catch (err) { console.error(err); }
    if (!silent) setLoading(false);
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  // Poll every 15 seconds for new announcements
  useEffect(() => {
    const t = setInterval(() => fetchAnnouncements(true), 15000);
    return () => clearInterval(t);
  }, []);

  const handleCreate = async () => {
    if (!form.title || !form.message) return;
    setPosting(true);
    try {
      const res = await createAnnouncement(form);
      setAnnouncements(prev => [res.data, ...prev]);
      setForm({ title:"", message:"", type:"info" });
      setShowForm(false);
    } catch (err) { console.error(err); }
    setPosting(false);
  };

  const handleToggle = async (id, active) => {
    try {
      await toggleAnnouncement(id, !active);
      setAnnouncements(prev => prev.map(a => a._id===id ? {...a, active:!active} : a));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(a => a._id !== id));
    } catch (err) { console.error(err); }
  };

  const dismiss = (id) => {
    const newDismissed = [...dismissed, id];
    setDismissed(newDismissed);
    localStorage.setItem("fixit_dismissed", JSON.stringify(newDismissed));
  };

  const visible = announcements.filter(a => user?.role === "admin" || (a.active && !dismissed.includes(a._id)));

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff/60000), hrs = Math.floor(diff/3600000), days = Math.floor(diff/86400000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hrs < 24) return `${hrs}h ago`;
    return `${days}d ago`;
  };

  if (loading) return null;
  if (visible.length === 0 && user?.role !== "admin") return null;

  return (
    <div style={{marginBottom:32}}>
      {/* ADMIN HEADER */}
      {user?.role === "admin" && (
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div className="section-label" style={{margin:0}}>◆ ANNOUNCEMENTS</div>
          <button className="btn-lime" onClick={()=>setShowForm(!showForm)}
            style={{padding:"7px 16px",fontSize:10,letterSpacing:".1em"}}>
            {showForm ? "✕ CANCEL" : "+ NEW"}
          </button>
        </div>
      )}

      {/* CREATE FORM */}
      {showForm && user?.role === "admin" && (
        <div className="card af" style={{padding:16,marginBottom:12}}>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <input className="input" style={{padding:"10px 14px"}} placeholder="Announcement title *"
              value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/>
            <textarea className="input" style={{padding:"10px 14px",minHeight:70,resize:"vertical"}}
              placeholder="Message to all users…"
              value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))}/>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {Object.entries(TYPE_CONFIG).map(([k,v])=>(
                <button key={k} onClick={()=>setForm(f=>({...f,type:k}))}
                  style={{flex:1,minWidth:60,padding:"8px 4px",border:`1px solid ${form.type===k?v.color:"var(--border)"}`,background:form.type===k?v.bg:"var(--bg3)",color:form.type===k?v.color:"var(--muted)",fontSize:9,letterSpacing:".1em",cursor:"none",transition:"all .15s"}}>
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
            <button className="btn-lime" onClick={handleCreate} disabled={posting||!form.title||!form.message}
              style={{padding:"10px",fontSize:11,letterSpacing:".1em"}}>
              {posting ? "POSTING…" : "→ POST ANNOUNCEMENT"}
            </button>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS LIST */}
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {visible.length === 0 && user?.role === "admin" && (
          <div style={{padding:"24px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)",color:"var(--muted)",fontSize:12}}>
            No announcements yet. Create one to notify all users!
          </div>
        )}
        {visible.map((a,i)=>{
          const t = TYPE_CONFIG[a.type] || TYPE_CONFIG.info;
          return (
            <div key={a._id} className="af"
              style={{padding:"14px 18px",background:t.bg,border:`1px solid ${t.color}44`,borderLeft:`3px solid ${t.color}`,position:"relative",animationDelay:`${i*.06}s`,opacity:user?.role==="admin"&&!a.active?.5:1}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                <span style={{fontSize:18,flexShrink:0}}>{t.icon}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                    <span style={{fontSize:12,fontWeight:600,color:t.color}}>{a.title}</span>
                    <span className="pill" style={{border:`1px solid ${t.color}44`,color:t.color,fontSize:8}}>{t.label}</span>
                    {user?.role==="admin"&&!a.active&&<span className="pill" style={{border:"1px solid var(--border)",color:"var(--muted)",fontSize:8}}>HIDDEN</span>}
                  </div>
                  <p style={{fontSize:12,color:"var(--soft)",lineHeight:1.6,fontFamily:"var(--font-body)",marginBottom:6}}>{a.message}</p>
                  <div style={{fontSize:9,color:"var(--muted)"}}>By {a.createdBy?.name}  ·  {timeAgo(a.createdAt)}</div>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0}}>
                  {user?.role === "admin" ? (
                    <>
                      <button onClick={()=>handleToggle(a._id,a.active)}
                        style={{background:"none",border:`1px solid ${a.active?"var(--border)":"var(--lime)"}`,color:a.active?"var(--muted)":"var(--lime)",fontSize:9,padding:"4px 8px",cursor:"none",letterSpacing:".08em",transition:"all .2s"}}>
                        {a.active?"HIDE":"SHOW"}
                      </button>
                      <button onClick={()=>handleDelete(a._id)}
                        style={{background:"none",border:"1px solid var(--border)",color:"var(--muted)",fontSize:9,padding:"4px 8px",cursor:"none",transition:"all .2s"}}
                        onMouseEnter={e=>e.target.style.color="var(--coral)"}
                        onMouseLeave={e=>e.target.style.color="var(--muted)"}>✕</button>
                    </>
                  ) : (
                    <button onClick={()=>dismiss(a._id)}
                      style={{background:"none",border:"none",color:"var(--muted)",fontSize:14,cursor:"none",transition:"color .2s",padding:"2px"}}
                      onMouseEnter={e=>e.target.style.color=t.color}
                      onMouseLeave={e=>e.target.style.color="var(--muted)"}>✕</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}