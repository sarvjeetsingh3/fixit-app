import { useState, useEffect } from "react";
import { getProblems, updateStatus, addComment } from "../api";
import { CATEGORIES, STATUS } from "./constants";
import { StatusPill } from "./Shared";

const PRIORITY_COLOR = { low:"#4ade80", medium:"#ffe066", high:"#ff4d6d" };

function JobCard({ job, onUpdateStatus, onComment, expanded, onToggle }) {
  const [comment,  setComment]  = useState("");
  const [posting,  setPosting]  = useState(false);
  const [updating, setUpdating] = useState(false);
  const cat = CATEGORIES.find(c => c.id === job.category);

  const allImages = job.images?.length > 0 ? job.images : job.image ? [job.image] : [];

  const handleStatus = async (newStatus) => {
    setUpdating(true);
    await onUpdateStatus(job._id, newStatus);
    setUpdating(false);
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    setPosting(true);
    await onComment(job._id, comment);
    setComment("");
    setPosting(false);
  };

  return (
    <div className="card au" style={{ padding:0, overflow:"hidden", borderColor: expanded ? "var(--purple)" : "var(--border)" }}>

      {/* CARD HEADER — always visible */}
      <div onClick={onToggle}
        style={{ padding:"16px 20px", display:"flex", alignItems:"center", gap:14, cursor:"none", background: expanded ? "rgba(167,139,250,.06)" : "var(--bg2)", transition:"background .2s" }}>

        {/* Category Icon */}
        <div style={{ width:42, height:42, background:`${cat?.color}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>
          {cat?.icon}
        </div>

        {/* Info */}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:600, marginBottom:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {job.title}
          </div>
          <div style={{ fontSize:10, color:"var(--muted)", display:"flex", gap:10, flexWrap:"wrap" }}>
            <span>📍 {job.location || "No location"}</span>
            <span>👤 {job.submittedBy?.name}</span>
            <span>📅 {job.assignedAt ? new Date(job.assignedAt).toLocaleDateString() : job.createdAt?.split("T")[0]}</span>
          </div>
        </div>

        {/* Badges */}
        <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
          <span className="pill" style={{ border:`1px solid ${PRIORITY_COLOR[job.priority]}44`, color:PRIORITY_COLOR[job.priority], background:`${PRIORITY_COLOR[job.priority]}10`, fontSize:8 }}>
            {job.priority?.toUpperCase()}
          </span>
          <StatusPill status={job.status} />
          <span style={{ fontSize:12, color:expanded ? "var(--purple)" : "var(--muted)", transition:"transform .2s", display:"inline-block", transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
        </div>
      </div>

      {/* EXPANDED CONTENT */}
      {expanded && (
        <div style={{ borderTop:"1px solid var(--border)", animation:"fadeDown .2s ease" }}>

          {/* Photo */}
          {allImages.length > 0 && (
            <img src={allImages[0]} alt="" style={{ width:"100%", maxHeight:200, objectFit:"cover", display:"block" }} />
          )}

          {/* Description */}
          <div style={{ padding:"16px 20px", borderBottom:"1px solid var(--border)" }}>
            <div className="section-label">DESCRIPTION</div>
            <p style={{ fontSize:12, color:"var(--soft)", lineHeight:1.7, fontFamily:"var(--font-body)" }}>
              {job.description || "No description provided."}
            </p>
            {job.adminNote && (
              <div style={{ marginTop:10, padding:"10px 12px", background:"rgba(200,241,53,.06)", borderLeft:"3px solid var(--lime)" }}>
                <div className="section-label" style={{ marginBottom:4 }}>ADMIN NOTE</div>
                <p style={{ fontSize:11, color:"var(--soft)", fontFamily:"var(--font-body)" }}>{job.adminNote}</p>
              </div>
            )}
          </div>

          {/* ACTION BUTTONS */}
          {job.status !== "resolved" && job.status !== "rejected" && (
            <div style={{ padding:"14px 20px", borderBottom:"1px solid var(--border)", display:"flex", gap:8, flexWrap:"wrap" }}>
              <div className="section-label" style={{ width:"100%", marginBottom:4 }}>UPDATE STATUS</div>
              {job.status !== "in-progress" && (
                <button className="btn-ghost" onClick={() => handleStatus("in-progress")} disabled={updating}
                  style={{ padding:"10px 20px", fontSize:11, letterSpacing:".08em", borderColor:"var(--lime)", color:"var(--lime)", flex:1 }}>
                  {updating ? <div className="spinner" style={{ borderColor:"var(--lime)", borderTopColor:"transparent" }}/> : "⚡ START JOB"}
                </button>
              )}
              {job.status === "in-progress" && (
                <button className="btn-lime" onClick={() => handleStatus("resolved")} disabled={updating}
                  style={{ padding:"10px 20px", fontSize:11, letterSpacing:".08em", flex:1 }}>
                  {updating ? <div className="spinner" style={{ borderColor:"#000", borderTopColor:"transparent" }}/> : "✅ MARK RESOLVED"}
                </button>
              )}
            </div>
          )}

          {/* Resolved / Rejected state */}
          {(job.status === "resolved" || job.status === "rejected") && (
            <div style={{ padding:"12px 20px", borderBottom:"1px solid var(--border)", textAlign:"center", fontSize:12, color: job.status === "resolved" ? "var(--green)" : "var(--coral)" }}>
              {job.status === "resolved" ? "✅ Job completed" : "❌ Job rejected by admin"}
            </div>
          )}

          {/* COMMENTS */}
          <div style={{ padding:"14px 20px" }}>
            <div className="section-label">WORK NOTES ({job.comments?.length || 0})</div>
            <div style={{ maxHeight:180, overflowY:"auto", marginBottom:10 }}>
              {(!job.comments || job.comments.length === 0) ? (
                <div style={{ fontSize:11, color:"var(--muted)", padding:"10px 0" }}>No notes yet. Add a work update below.</div>
              ) : job.comments.map((c, i) => (
                <div key={c._id} style={{ padding:"8px 10px", background:"var(--bg3)", border:"1px solid var(--border)", marginBottom:4, animation:`fadeUp .3s ${i*.04}s ease both` }}>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:3 }}>
                    <span style={{ fontSize:11, fontWeight:500 }}>{c.user?.name}</span>
                    <span style={{ fontSize:9, color:"var(--muted)" }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize:11, color:"var(--soft)", fontFamily:"var(--font-body)", lineHeight:1.5 }}>{c.text}</p>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <input className="input" style={{ padding:"9px 12px", fontSize:11, flex:1 }}
                placeholder="Add a work note…" value={comment}
                onChange={e => setComment(e.target.value)}
                onKeyDown={e => e.key==="Enter" && handleComment()}/>
              <button className="btn-lime" onClick={handleComment} disabled={posting || !comment.trim()}
                style={{ padding:"9px 16px", fontSize:11, flexShrink:0 }}>
                {posting ? <div className="spinner" style={{ borderColor:"#000", borderTopColor:"transparent" }}/> : "POST"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TechnicianDashboard({ user, setView }) {
  const [jobs,      setJobs]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [tab,       setTab]       = useState("all");
  const [expandedId,setExpandedId]= useState(null);

  useEffect(() => {
    fetchJobs();
    const t = setInterval(() => fetchJobs(true), 15000);
    return () => clearInterval(t);
  }, []);

  const fetchJobs = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await getProblems();
      setJobs(res.data.problems || []);
    } catch (err) { console.error(err); }
    if (!silent) setLoading(false);
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await updateStatus(id, { status: newStatus });
      setJobs(prev => prev.map(j => j._id === id ? res.data : j));
    } catch (err) { console.error(err); }
  };

  const handleComment = async (id, text) => {
    try {
      await addComment(id, text);
      await fetchJobs(true);
    } catch (err) { console.error(err); }
  };

  const filtered = tab === "all" ? jobs : jobs.filter(j => j.status === tab);

  const stats = {
    total:      jobs.length,
    pending:    jobs.filter(j => j.status === "pending" || j.status === "reviewing").length,
    inProgress: jobs.filter(j => j.status === "in-progress").length,
    resolved:   jobs.filter(j => j.status === "resolved").length,
  };

  return (
    <div style={{ paddingTop:32, maxWidth:900, margin:"0 auto" }}>

      {/* HEADER */}
      <div style={{ marginBottom:32 }} className="au">
        <div className="section-label">◆ TECHNICIAN PANEL</div>
        <div style={{ fontFamily:"var(--font-display)", fontSize:"clamp(32px,5vw,52px)", lineHeight:1, letterSpacing:".02em" }}>
          MY <span style={{ color:"var(--purple)" }}>JOB BOARD</span>
        </div>
        <p style={{ color:"var(--soft)", fontSize:13, marginTop:8, fontFamily:"var(--font-body)" }}>
          Welcome back, <strong style={{ color:"var(--purple)" }}>{user?.name}</strong>! Here are your assigned jobs.
        </p>
      </div>

      {/* STATS */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1, background:"var(--border)", marginBottom:28 }} className="au">
        {[
          { l:"ASSIGNED",    v:stats.total,      c:"var(--purple)", i:"🔧" },
          { l:"PENDING",     v:stats.pending,    c:"var(--yellow)", i:"⏳" },
          { l:"IN PROGRESS", v:stats.inProgress, c:"var(--lime)",   i:"⚡" },
          { l:"COMPLETED",   v:stats.resolved,   c:"var(--green)",  i:"✅" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding:"16px 12px", textAlign:"center", border:"none", borderRadius:0 }}>
            <div style={{ fontSize:20, marginBottom:4 }}>{s.i}</div>
            <div style={{ fontFamily:"var(--font-display)", fontSize:32, color:s.c, lineHeight:1 }}>{s.v}</div>
            <div style={{ fontSize:8, color:"var(--muted)", letterSpacing:".2em", marginTop:4 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* TABS */}
      <div style={{ display:"flex", gap:1, background:"var(--border)", marginBottom:20, overflow:"auto" }} className="au">
        {[
          { k:"all",         l:`All (${stats.total})`               },
          { k:"reviewing",   l:`Pending (${stats.pending})`         },
          { k:"in-progress", l:`In Progress (${stats.inProgress})`  },
          { k:"resolved",    l:`Completed (${stats.resolved})`      },
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            style={{ flex:1, padding:"10px 8px", background:tab===t.k?"var(--purple)":"var(--bg2)", color:tab===t.k?"#fff":"var(--muted)", border:"none", fontSize:9, letterSpacing:".1em", cursor:"none", whiteSpace:"nowrap", transition:"all .2s", minWidth:80 }}>
            {t.l.toUpperCase()}
          </button>
        ))}
      </div>

      {/* JOB LIST */}
      {loading ? (
        <div style={{ padding:"60px", textAlign:"center", background:"var(--bg2)", border:"1px solid var(--border)" }}>
          <div className="spinner" style={{ borderColor:"var(--purple)", borderTopColor:"transparent", margin:"0 auto", width:24, height:24 }} />
          <div style={{ color:"var(--muted)", fontSize:12, marginTop:12 }}>Loading your jobs…</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding:"60px 20px", textAlign:"center", background:"var(--bg2)", border:"1px solid var(--border)" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🔧</div>
          <div style={{ fontFamily:"var(--font-display)", fontSize:24, color:"var(--purple)", marginBottom:8 }}>
            {tab === "all" ? "NO JOBS ASSIGNED YET" : "NO JOBS IN THIS CATEGORY"}
          </div>
          <div style={{ color:"var(--muted)", fontSize:12 }}>
            {tab === "all" ? "Wait for an admin to assign jobs to you." : "Switch to a different tab."}
          </div>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {filtered.map((job, i) => (
            <div key={job._id} style={{ animationDelay:`${i * .06}s` }}>
              <JobCard
                job={job}
                expanded={expandedId === job._id}
                onToggle={() => setExpandedId(expandedId === job._id ? null : job._id)}
                onUpdateStatus={handleUpdateStatus}
                onComment={handleComment}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}