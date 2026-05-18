import { useState, useEffect } from "react";
import { getProblem, upvoteProblem, addComment, deleteComment } from "../api";
import { CATEGORIES } from "./constants";
import { StatusPill } from "./Shared";

export default function ReportDetail({ problemId, user, setView, onBack }) {
  const [problem,  setProblem]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [comment,  setComment]  = useState("");
  const [posting,  setPosting]  = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  const [copied,   setCopied]   = useState(false);
  const [activeImg,setActiveImg]= useState(0);

  useEffect(() => { fetchProblem(); }, [problemId]);

  const fetchProblem = async () => {
    setLoading(true);
    try {
      const res = await getProblem(problemId);
      setProblem(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleUpvote = async () => {
    if (upvoting) return;
    setUpvoting(true);
    try { await upvoteProblem(problemId); await fetchProblem(); }
    catch (err) { console.error(err); }
    setUpvoting(false);
  };

  const handleComment = async () => {
    if (!comment.trim() || posting) return;
    setPosting(true);
    try { await addComment(problemId, comment); setComment(""); await fetchProblem(); }
    catch (err) { console.error(err); }
    setPosting(false);
  };

  const handleDeleteComment = async (cId) => {
    try { await deleteComment(problemId, cId); await fetchProblem(); }
    catch (err) { console.error(err); }
  };

  const handleShare = () => {
    const url = `${window.location.origin}?report=${problemId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff/60000), hrs = Math.floor(diff/3600000), days = Math.floor(diff/86400000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hrs < 24) return `${hrs}h ago`;
    return `${days}d ago`;
  };

  const isUpvoted = problem?.upvotes?.includes(user?._id) || false;
  const cat = CATEGORIES.find(c => c.id === problem?.category);

  const allImages = problem ? (
    problem.images?.length > 0 ? problem.images :
    problem.image ? [problem.image] : []
  ) : [];

  if (loading) return (
    <div style={{padding:"80px 20px",textAlign:"center"}}>
      <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",margin:"0 auto",width:24,height:24}}/>
      <div style={{color:"var(--muted)",fontSize:12,marginTop:12}}>Loading report…</div>
    </div>
  );

  if (!problem) return (
    <div style={{padding:"80px 20px",textAlign:"center",color:"var(--muted)"}}>Report not found.</div>
  );

  return (
    <div style={{maxWidth:760,margin:"0 auto",paddingTop:40,animation:"fadeUp .5s ease"}}>
      <button className="btn-ghost" onClick={onBack} style={{padding:"7px 18px",fontSize:11,marginBottom:28}}>← BACK</button>

      {/* MAIN CARD */}
      <div className="card scan" style={{padding:0,marginBottom:16,overflow:"hidden"}}>

        {/* PHOTO GALLERY */}
        {allImages.length > 0 && (
          <div>
            <div style={{position:"relative",background:"#000"}}>
              <img src={allImages[activeImg]} alt="main" style={{width:"100%",maxHeight:280,objectFit:"cover",display:"block"}}/>
              {allImages.length > 1 && (
                <div style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,.6)",color:"#fff",fontSize:10,padding:"4px 10px",letterSpacing:".1em"}}>
                  {activeImg+1} / {allImages.length}
                </div>
              )}
              {allImages.length > 1 && (
                <>
                  <button onClick={()=>setActiveImg(i=>(i-1+allImages.length)%allImages.length)}
                    style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",background:"rgba(0,0,0,.6)",border:"none",color:"#fff",width:32,height:32,borderRadius:"50%",fontSize:16,cursor:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
                  <button onClick={()=>setActiveImg(i=>(i+1)%allImages.length)}
                    style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"rgba(0,0,0,.6)",border:"none",color:"#fff",width:32,height:32,borderRadius:"50%",fontSize:16,cursor:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
                </>
              )}
            </div>
            {allImages.length > 1 && (
              <div style={{display:"flex",gap:4,padding:"8px",background:"var(--bg3)",overflowX:"auto"}}>
                {allImages.map((img,i)=>(
                  <img key={i} src={img} alt="" onClick={()=>setActiveImg(i)}
                    style={{width:52,height:52,objectFit:"cover",flexShrink:0,cursor:"none",border:`2px solid ${activeImg===i?"var(--lime)":"transparent"}`,opacity:activeImg===i?1:.6,transition:"all .2s"}}/>
                ))}
              </div>
            )}
          </div>
        )}

        {/* HEADER */}
        <div style={{padding:"20px 24px",borderBottom:"1px solid var(--border)",background:"var(--bg3)"}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:12}}>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8,flexWrap:"wrap"}}>
                <span style={{fontSize:22}}>{cat?.icon}</span>
                <span style={{fontSize:9,color:cat?.color,letterSpacing:".15em",border:`1px solid ${cat?.color}44`,padding:"2px 8px"}}>{cat?.label?.toUpperCase()}</span>
                <StatusPill status={problem.status}/>
                {problem.priority==="high" && <span className="pill" style={{border:"1px solid #ff4d6d44",color:"#ff4d6d",background:"#ff4d6d10"}}>HIGH</span>}
              </div>
              <h2 style={{fontSize:20,fontWeight:700,lineHeight:1.3,marginBottom:6}}>{problem.title}</h2>
              <div style={{fontSize:11,color:"var(--muted)"}}>
                By <strong style={{color:"var(--soft)"}}>{problem.submittedBy?.name}</strong>  ·  📍 {problem.location||"No location"}  ·  {timeAgo(problem.createdAt)}
              </div>
            </div>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div style={{padding:"20px 24px",borderBottom:"1px solid var(--border)"}}>
          <div className="section-label">DESCRIPTION</div>
          <p style={{fontSize:13,color:"var(--soft)",lineHeight:1.8,fontFamily:"var(--font-body)"}}>{problem.description||"No description provided."}</p>
        </div>

        {/* ASSIGNED TECHNICIAN — visible to all */}
        {problem.assignedTo && (
          <div style={{padding:"16px 24px",borderBottom:"1px solid var(--border)",background:"rgba(167,139,250,.05)",borderLeft:"3px solid var(--purple)"}}>
            <div className="section-label" style={{color:"var(--purple)"}}>🔧 ASSIGNED TECHNICIAN</div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginTop:6}}>
              <div style={{width:36,height:36,background:"var(--purple)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:700,color:"#fff",flexShrink:0}}>
                {problem.assignedTo.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{fontSize:13,fontWeight:500,color:"var(--purple)"}}>{problem.assignedTo.name}</div>
                <div style={{fontSize:10,color:"var(--muted)",marginTop:2}}>
                  {problem.assignedAt ? `Assigned ${timeAgo(problem.assignedAt)}` : "Recently assigned"}
                </div>
              </div>
              <div style={{marginLeft:"auto"}}>
                <StatusPill status={problem.status}/>
              </div>
            </div>
          </div>
        )}

        {/* NOT ASSIGNED YET — show to user only */}
        {!problem.assignedTo && user?.role === "user" && problem.status !== "resolved" && problem.status !== "rejected" && (
          <div style={{padding:"12px 24px",borderBottom:"1px solid var(--border)",background:"rgba(255,224,102,.04)",borderLeft:"3px solid var(--yellow)44"}}>
            <div style={{fontSize:11,color:"var(--muted)"}}>⏳ Waiting to be assigned to a technician</div>
          </div>
        )}

        {/* ADMIN NOTE */}
        {problem.adminNote && (
          <div style={{padding:"16px 24px",borderBottom:"1px solid var(--border)",background:"rgba(200,241,53,.05)",borderLeft:"3px solid var(--lime)"}}>
            <div className="section-label">ADMIN NOTE</div>
            <p style={{fontSize:12,color:"var(--soft)",fontFamily:"var(--font-body)"}}>{problem.adminNote}</p>
          </div>
        )}

        {/* ACTIONS */}
        <div style={{padding:"16px 24px",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <button className={isUpvoted?"btn-lime":"btn-ghost"} onClick={handleUpvote} disabled={upvoting}
            style={{padding:"9px 20px",fontSize:12,letterSpacing:".06em",display:"flex",alignItems:"center",gap:8}}>
            {upvoting ? <div className="spinner" style={{borderColor:isUpvoted?"#000":"var(--lime)",borderTopColor:"transparent"}}/> : "👍"}
            <span>{isUpvoted?"Upvoted":"Upvote"}</span>
            <span style={{fontFamily:"var(--font-display)",fontSize:16,lineHeight:1}}>{problem.upvotes?.length||0}</span>
          </button>
          <button className="btn-ghost" onClick={handleShare}
            style={{padding:"9px 20px",fontSize:12,letterSpacing:".06em",display:"flex",alignItems:"center",gap:8,borderColor:copied?"var(--lime)":"var(--border)",color:copied?"var(--lime)":"var(--soft)"}}>
            {copied?"✅ COPIED!":"🔗 SHARE"}
          </button>
          <div style={{marginLeft:"auto",fontSize:10,color:"var(--muted)"}}>
            💬 {problem.comments?.length||0} comments
          </div>
        </div>
      </div>

      {/* COMMENTS */}
      <div className="card" style={{padding:0,overflow:"hidden"}}>
        <div style={{padding:"14px 20px",borderBottom:"1px solid var(--border)",background:"var(--bg3)"}}>
          <div className="section-label" style={{margin:0}}>◆ COMMENTS ({problem.comments?.length||0})</div>
        </div>
        <div style={{maxHeight:400,overflowY:"auto"}}>
          {(!problem.comments||problem.comments.length===0) ? (
            <div style={{padding:"32px 20px",textAlign:"center",color:"var(--muted)",fontSize:12}}>
              <div style={{fontSize:28,marginBottom:8}}>💬</div>No comments yet. Be the first!
            </div>
          ) : problem.comments.map((c,i)=>(
            <div key={c._id} style={{padding:"14px 20px",borderBottom:"1px solid var(--border)",display:"flex",gap:12,animation:`fadeUp .3s ${i*.05}s ease both`}}>
              <div style={{width:30,height:30,background:"var(--lime)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#000",flexShrink:0}}>
                {c.user?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{fontSize:12,fontWeight:500}}>{c.user?.name}</span>
                  <span style={{fontSize:10,color:"var(--muted)"}}>{timeAgo(c.createdAt)}</span>
                </div>
                <p style={{fontSize:12,color:"var(--soft)",lineHeight:1.6,fontFamily:"var(--font-body)"}}>{c.text}</p>
              </div>
              {(user?._id===c.user?._id||user?.role==="admin") && (
                <button onClick={()=>handleDeleteComment(c._id)}
                  style={{background:"none",border:"none",color:"var(--muted)",fontSize:12,cursor:"none",flexShrink:0,padding:"4px",transition:"color .2s"}}
                  onMouseEnter={e=>e.target.style.color="var(--coral)"}
                  onMouseLeave={e=>e.target.style.color="var(--muted)"}>✕</button>
              )}
            </div>
          ))}
        </div>
        <div style={{padding:"16px 20px",borderTop:"1px solid var(--border)",background:"var(--bg3)",display:"flex",gap:10}}>
          <input className="input" style={{padding:"10px 14px",fontSize:12,flex:1}}
            placeholder="Write a comment…" value={comment}
            onChange={e=>setComment(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&handleComment()}/>
          <button className="btn-lime" onClick={handleComment} disabled={posting||!comment.trim()}
            style={{padding:"10px 18px",fontSize:11,letterSpacing:".08em",flexShrink:0}}>
            {posting?<div className="spinner" style={{borderColor:"#000",borderTopColor:"transparent"}}/>:"POST"}
          </button>
        </div>
      </div>
    </div>
  );
}