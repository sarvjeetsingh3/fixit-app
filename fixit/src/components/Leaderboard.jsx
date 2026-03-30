import { useState, useEffect } from "react";
import { getLeaderboard } from "../api";

const BADGES = [
  { min: 10, label: "🏆 Champion",   color: "#ffe066" },
  { min: 5,  label: "⭐ Reporter",   color: "#c8f135" },
  { min: 2,  label: "🌱 Newcomer",   color: "#00f5ff" },
  { min: 0,  label: "👋 Starter",    color: "#7a9bb5" },
];

const getBadge = (count) => BADGES.find(b => count >= b.min) || BADGES[3];

const RANK_COLORS = ["#ffe066", "#94a3b8", "#fb923c"];
const RANK_ICONS  = ["🥇", "🥈", "🥉"];

export default function Leaderboard({ user, setView }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState("reports");

  useEffect(() => { fetchLeaders(); }, []);

  const fetchLeaders = async () => {
    setLoading(true);
    try {
      const res = await getLeaderboard();
      setLeaders(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const sorted = [...leaders].sort((a, b) =>
    tab === "reports" ? b.reportsCount - a.reportsCount : b.resolvedCount - a.resolvedCount
  );

  const myRank = sorted.findIndex(u => u._id === user?._id) + 1;

  return (
    <div style={{paddingTop:40,maxWidth:760,margin:"0 auto",animation:"fadeUp .5s ease"}}>
      <button className="btn-ghost" onClick={()=>setView("home")} style={{padding:"7px 18px",fontSize:11,marginBottom:28}}>← BACK</button>

      {/* HEADER */}
      <div style={{marginBottom:36}}>
        <div className="section-label">◆ COMMUNITY</div>
        <div style={{fontFamily:"var(--font-display)",fontSize:48,lineHeight:1,letterSpacing:".02em"}}>
          LEADER<span style={{color:"var(--lime)"}}>BOARD</span>
        </div>
        <p style={{color:"var(--soft)",fontSize:13,marginTop:8,fontFamily:"var(--font-body)"}}>
          Top community members making a difference. Keep reporting to climb the ranks!
        </p>
      </div>

      {/* YOUR RANK */}
      {myRank > 0 && (
        <div className="card af" style={{padding:"16px 20px",marginBottom:24,borderColor:"var(--lime)44",background:"rgba(200,241,53,.05)",display:"flex",alignItems:"center",gap:16}}>
          <div style={{fontFamily:"var(--font-display)",fontSize:36,color:"var(--lime)",lineHeight:1}}>#{myRank}</div>
          <div>
            <div style={{fontSize:12,fontWeight:500}}>Your current rank</div>
            <div style={{fontSize:10,color:"var(--muted)",marginTop:2}}>
              {sorted[myRank-1]?.reportsCount||0} reports · {sorted[myRank-1]?.resolvedCount||0} resolved
            </div>
          </div>
          <div style={{marginLeft:"auto"}}>
            {(() => { const b = getBadge(sorted[myRank-1]?.reportsCount||0); return <span className="pill" style={{border:`1px solid ${b.color}44`,color:b.color,background:`${b.color}10`,fontSize:10}}>{b.label}</span>; })()}
          </div>
        </div>
      )}

      {/* TABS */}
      <div style={{display:"flex",gap:1,background:"var(--border)",marginBottom:20}}>
        {[
          { k:"reports",  l:"📋 Most Reports"  },
          { k:"resolved", l:"✅ Most Resolved" },
        ].map(t => (
          <button key={t.k} onClick={()=>setTab(t.k)}
            style={{flex:1,padding:"10px",background:tab===t.k?"var(--lime)":"var(--bg2)",color:tab===t.k?"#000":"var(--muted)",border:"none",fontSize:11,letterSpacing:".1em",cursor:"none",transition:"all .2s"}}>
            {t.l.toUpperCase()}
          </button>
        ))}
      </div>

      {/* TOP 3 PODIUM */}
      {!loading && sorted.length >= 3 && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1.2fr 1fr",gap:8,marginBottom:20}}>
          {[sorted[1], sorted[0], sorted[2]].map((u, i) => {
            const realRank = i === 1 ? 1 : i === 0 ? 2 : 3;
            const badge = getBadge(u?.reportsCount||0);
            const heights = ["140px","170px","120px"];
            return (
              <div key={u?._id} className="card" style={{padding:"20px 12px",textAlign:"center",background:realRank===1?"rgba(255,224,102,.06)":"var(--bg2)",borderColor:realRank===1?"var(--yellow)44":"var(--border)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-end",minHeight:heights[i],animation:`fadeUp .5s ${i*.1}s ease both`}}>
                <div style={{fontSize:28,marginBottom:8}}>{RANK_ICONS[realRank-1]}</div>
                <div style={{width:44,height:44,background:RANK_COLORS[realRank-1],display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"#000",marginBottom:8}}>
                  {u?.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{fontSize:12,fontWeight:600,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",width:"100%"}}>{u?.name}</div>
                <div style={{fontFamily:"var(--font-display)",fontSize:28,color:RANK_COLORS[realRank-1],lineHeight:1}}>
                  {tab==="reports" ? u?.reportsCount||0 : u?.resolvedCount||0}
                </div>
                <div style={{fontSize:9,color:"var(--muted)",letterSpacing:".1em",marginTop:2}}>{tab==="reports"?"REPORTS":"RESOLVED"}</div>
                <span className="pill" style={{border:`1px solid ${badge.color}44`,color:badge.color,background:`${badge.color}10`,fontSize:8,marginTop:6}}>{badge.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL LIST */}
      {loading ? (
        <div style={{padding:"40px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
          <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:20,height:20}}/>
          <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading leaderboard…</div>
        </div>
      ) : sorted.length === 0 ? (
        <div style={{padding:"60px 20px",textAlign:"center",background:"var(--bg2)",border:"1px solid var(--border)"}}>
          <div style={{fontSize:40,marginBottom:12}}>🏆</div>
          <div style={{color:"var(--muted)",fontSize:13}}>No reporters yet. Be the first!</div>
          <button className="btn-lime" onClick={()=>setView("report")} style={{marginTop:16,padding:"10px 24px",fontSize:12}}>📸 REPORT NOW</button>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:1,background:"var(--border)"}}>
          {sorted.map((u, i) => {
            const badge   = getBadge(tab==="reports" ? u.reportsCount : u.resolvedCount);
            const isMe    = u._id === user?._id;
            const count   = tab==="reports" ? u.reportsCount : u.resolvedCount;
            const maxCount= sorted[0]?.[tab==="reports"?"reportsCount":"resolvedCount"] || 1;
            return (
              <div key={u._id} className="au"
                style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",background:isMe?"rgba(200,241,53,.06)":"var(--bg2)",borderLeft:isMe?"3px solid var(--lime)":"3px solid transparent",animationDelay:`${i*.04}s`}}>
                {/* RANK */}
                <div style={{width:32,textAlign:"center",flexShrink:0}}>
                  {i < 3 ? (
                    <span style={{fontSize:20}}>{RANK_ICONS[i]}</span>
                  ) : (
                    <span style={{fontFamily:"var(--font-display)",fontSize:18,color:"var(--muted)"}}>{i+1}</span>
                  )}
                </div>

                {/* AVATAR */}
                <div style={{width:36,height:36,background:isMe?"var(--lime)":"var(--bg4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:700,color:isMe?"#000":"var(--soft)",flexShrink:0}}>
                  {u.name?.charAt(0).toUpperCase()}
                </div>

                {/* INFO */}
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                    <span style={{fontSize:13,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name}</span>
                    {isMe && <span style={{fontSize:8,color:"var(--lime)",letterSpacing:".1em",border:"1px solid var(--lime)44",padding:"1px 6px"}}>YOU</span>}
                  </div>
                  {/* PROGRESS BAR */}
                  <div style={{height:3,background:"var(--bg4)",borderRadius:2,overflow:"hidden",maxWidth:200}}>
                    <div style={{height:"100%",background:badge.color,width:`${(count/maxCount)*100}%`,transition:"width 1s cubic-bezier(.23,1,.32,1)",borderRadius:2}}/>
                  </div>
                </div>

                {/* BADGE */}
                <span className="pill" style={{border:`1px solid ${badge.color}44`,color:badge.color,background:`${badge.color}10`,fontSize:9,flexShrink:0}}>{badge.label}</span>

                {/* COUNT */}
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontFamily:"var(--font-display)",fontSize:24,color:badge.color,lineHeight:1}}>{count}</div>
                  <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".1em"}}>{tab==="reports"?"REPORTS":"RESOLVED"}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}