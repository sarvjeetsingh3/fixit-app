import { useState, useEffect } from "react";
import { getAllUsers, updateUserRole, deleteUser } from "../api";

const ROLE_STYLE = {
  admin:      { color:"var(--lime)",   bg:"rgba(200,241,53,.1)",   border:"var(--lime)44",   icon:"⚡" },
  technician: { color:"var(--purple)", bg:"rgba(167,139,250,.1)",  border:"var(--purple)44", icon:"🔧" },
  user:       { color:"var(--cyan)",   bg:"rgba(0,245,255,.1)",    border:"var(--cyan)44",   icon:"👤" },
};

export default function UserManagement({ user, setView }) {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all");
  const [acting,  setActing]  = useState(null);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleRoleChange = async (id, newRole) => {
    const action = newRole === "admin" ? "promote to Admin" : newRole === "technician" ? "make Technician" : "demote to User";
    if (!window.confirm(`Are you sure you want to ${action}?`)) return;
    setActing(id);
    try {
      const res = await updateUserRole(id, newRole);
      setUsers(prev => prev.map(u => u._id === id ? res.data : u));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update role");
    }
    setActing(null);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This will also delete all their reports!`)) return;
    setActing(id);
    try {
      await deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user");
    }
    setActing(null);
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || u.role === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    all:        users.length,
    admin:      users.filter(u => u.role === "admin").length,
    technician: users.filter(u => u.role === "technician").length,
    user:       users.filter(u => u.role === "user").length,
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) return "today";
    if (days < 30) return `${days}d ago`;
    return `${Math.floor(days/30)}mo ago`;
  };

  return (
    <div style={{paddingTop:40,maxWidth:1000,margin:"0 auto",animation:"fadeUp .5s ease"}}>
      <button className="btn-ghost" onClick={()=>setView("admin")} style={{padding:"7px 18px",fontSize:11,marginBottom:28}}>← BACK</button>

      {/* HEADER */}
      <div style={{marginBottom:32}}>
        <div className="section-label">◆ ADMIN</div>
        <div style={{fontFamily:"var(--font-display)",fontSize:"clamp(32px,5vw,48px)",lineHeight:1,letterSpacing:".02em"}}>
          USER <span style={{color:"var(--lime)"}}>MANAGEMENT</span>
        </div>
        <p style={{color:"var(--soft)",fontSize:13,marginTop:8,fontFamily:"var(--font-body)"}}>
          Manage all registered users — promote, demote or remove them.
        </p>
      </div>

      {/* STATS */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,background:"var(--border)",marginBottom:28}}>
        {[
          {l:"TOTAL",       v:counts.all,        c:"var(--text)",   i:"👥"},
          {l:"ADMINS",      v:counts.admin,      c:"var(--lime)",   i:"⚡"},
          {l:"TECHNICIANS", v:counts.technician, c:"var(--purple)", i:"🔧"},
          {l:"USERS",       v:counts.user,       c:"var(--cyan)",   i:"👤"},
        ].map((s,i)=>(
          <div key={i} className="card" style={{padding:"16px 12px",textAlign:"center",border:"none",borderRadius:0}}>
            <div style={{fontSize:22,marginBottom:4}}>{s.i}</div>
            <div style={{fontFamily:"var(--font-display)",fontSize:32,color:s.c,lineHeight:1}}>{s.v}</div>
            <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".2em",marginTop:4}}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* SEARCH + FILTER */}
      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <input className="input" style={{padding:"10px 14px",fontSize:12,flex:1,minWidth:200}}
          placeholder="🔍 Search by name or email…"
          value={search} onChange={e=>setSearch(e.target.value)}/>
        <div style={{display:"flex",gap:1,background:"var(--border)"}}>
          {["all","user","technician","admin"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)}
              style={{padding:"10px 14px",background:filter===f?"var(--lime)":"var(--bg2)",color:filter===f?"#000":"var(--muted)",border:"none",fontSize:9,letterSpacing:".12em",cursor:"none",transition:"all .15s",textTransform:"uppercase"}}>
              {f} ({counts[f]??0})
            </button>
          ))}
        </div>
      </div>

      {/* USER LIST */}
      {loading ? (
        <div style={{padding:"40px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
          <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:20,height:20}}/>
          <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading users…</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{padding:"50px 20px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
          <div style={{fontSize:36,marginBottom:12}}>👥</div>
          <div style={{color:"var(--muted)",fontSize:13}}>No users found!</div>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:1,background:"var(--border)"}}>
          {/* HEADER ROW */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr auto auto auto auto",gap:12,padding:"10px 16px",background:"var(--bg3)",fontSize:8,color:"var(--muted)",letterSpacing:".18em"}}>
            <div>USER</div><div>EMAIL</div><div>ROLE</div><div>STATS</div><div>JOINED</div><div>ACTIONS</div>
          </div>

          {filtered.map((u,i)=>{
            const isMe    = u._id === user?._id;
            const isActing= acting === u._id;
            const rs      = ROLE_STYLE[u.role] || ROLE_STYLE.user;
            return (
              <div key={u._id} className="au"
                style={{display:"grid",gridTemplateColumns:"1fr 1fr auto auto auto auto",gap:12,padding:"14px 16px",background:isMe?"rgba(200,241,53,.06)":"var(--bg2)",alignItems:"center",borderLeft:isMe?"3px solid var(--lime)":"3px solid transparent",animationDelay:`${i*.04}s`}}
                onMouseEnter={e=>e.currentTarget.style.background=isMe?"rgba(200,241,53,.08)":"var(--bg3)"}
                onMouseLeave={e=>e.currentTarget.style.background=isMe?"rgba(200,241,53,.06)":"var(--bg2)"}>

                {/* NAME */}
                <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0}}>
                  <div style={{width:32,height:32,background:rs.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:"#000",flexShrink:0}}>
                    {u.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {u.name}
                      {isMe && <span style={{marginLeft:6,fontSize:8,color:"var(--lime)",border:"1px solid var(--lime)44",padding:"1px 5px",letterSpacing:".1em"}}>YOU</span>}
                    </div>
                  </div>
                </div>

                {/* EMAIL */}
                <div style={{fontSize:11,color:"var(--soft)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.email}</div>

                {/* ROLE */}
                <span className="pill" style={{border:`1px solid ${rs.border}`,color:rs.color,background:rs.bg,fontSize:8,whiteSpace:"nowrap"}}>
                  {rs.icon} {u.role.toUpperCase()}
                </span>

                {/* STATS */}
                <div style={{textAlign:"center",minWidth:50}}>
                  {u.role === "technician" ? (
                    <>
                      <div style={{fontFamily:"var(--font-display)",fontSize:18,color:"var(--purple)",lineHeight:1}}>{u.jobsAssigned||0}</div>
                      <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".1em"}}>JOBS</div>
                    </>
                  ) : (
                    <>
                      <div style={{fontFamily:"var(--font-display)",fontSize:18,color:"var(--lime)",lineHeight:1}}>{u.reportsCount||0}</div>
                      <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".1em"}}>REPORTS</div>
                    </>
                  )}
                </div>

                {/* JOINED */}
                <div style={{fontSize:10,color:"var(--muted)",whiteSpace:"nowrap"}}>{timeAgo(u.createdAt)}</div>

                {/* ACTIONS */}
                <div style={{display:"flex",gap:4,flexShrink:0,flexWrap:"wrap"}}>
                  {!isMe && (
                    <>
                      {/* Role change buttons */}
                      {u.role === "user" && (
                        <>
                          <button onClick={()=>handleRoleChange(u._id,"technician")} disabled={isActing}
                            style={{padding:"4px 8px",background:"rgba(167,139,250,.1)",border:"1px solid var(--purple)44",color:"var(--purple)",fontSize:8,letterSpacing:".08em",cursor:"none",transition:"all .2s",whiteSpace:"nowrap"}}
                            onMouseEnter={e=>e.currentTarget.style.background="rgba(167,139,250,.2)"}
                            onMouseLeave={e=>e.currentTarget.style.background="rgba(167,139,250,.1)"}>
                            {isActing?"…":"🔧 TECH"}
                          </button>
                          <button onClick={()=>handleRoleChange(u._id,"admin")} disabled={isActing}
                            style={{padding:"4px 8px",background:"rgba(200,241,53,.1)",border:"1px solid var(--lime)44",color:"var(--lime)",fontSize:8,letterSpacing:".08em",cursor:"none",transition:"all .2s",whiteSpace:"nowrap"}}
                            onMouseEnter={e=>e.currentTarget.style.background="rgba(200,241,53,.2)"}
                            onMouseLeave={e=>e.currentTarget.style.background="rgba(200,241,53,.1)"}>
                            {isActing?"…":"⬆ ADMIN"}
                          </button>
                        </>
                      )}
                      {u.role === "technician" && (
                        <button onClick={()=>handleRoleChange(u._id,"user")} disabled={isActing}
                          style={{padding:"4px 8px",background:"rgba(255,224,102,.1)",border:"1px solid #ffe06644",color:"var(--yellow)",fontSize:8,letterSpacing:".08em",cursor:"none",transition:"all .2s",whiteSpace:"nowrap"}}
                          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,224,102,.2)"}
                          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,224,102,.1)"}>
                          {isActing?"…":"⬇ USER"}
                        </button>
                      )}
                      {u.role === "admin" && (
                        <button onClick={()=>handleRoleChange(u._id,"user")} disabled={isActing}
                          style={{padding:"4px 8px",background:"rgba(255,224,102,.1)",border:"1px solid #ffe06644",color:"var(--yellow)",fontSize:8,letterSpacing:".08em",cursor:"none",transition:"all .2s",whiteSpace:"nowrap"}}
                          onMouseEnter={e=>e.currentTarget.style.background="rgba(255,224,102,.2)"}
                          onMouseLeave={e=>e.currentTarget.style.background="rgba(255,224,102,.1)"}>
                          {isActing?"…":"⬇ DEMOTE"}
                        </button>
                      )}
                      {/* DELETE */}
                      <button onClick={()=>handleDelete(u._id,u.name)} disabled={isActing}
                        style={{padding:"4px 8px",background:"rgba(255,77,109,.1)",border:"1px solid #ff4d6d44",color:"var(--coral)",fontSize:8,letterSpacing:".08em",cursor:"none",transition:"all .2s",whiteSpace:"nowrap"}}
                        onMouseEnter={e=>e.currentTarget.style.background="rgba(255,77,109,.2)"}
                        onMouseLeave={e=>e.currentTarget.style.background="rgba(255,77,109,.1)"}>
                        {isActing?"…":"✕ DEL"}
                      </button>
                    </>
                  )}
                  {isMe && <span style={{fontSize:9,color:"var(--muted)"}}>—</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{marginTop:12,fontSize:10,color:"var(--muted)",textAlign:"right"}}>
          Showing {filtered.length} of {users.length} users
        </div>
      )}
    </div>
  );
}