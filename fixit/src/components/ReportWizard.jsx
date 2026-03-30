import { useState, useRef } from "react";
import { CATEGORIES } from "./constants";
import { createProblem } from "../api";

const STEPS = ["Photos","Category","Details","Review"];
const MAX_PHOTOS = 5;

export default function ReportWizard({ setProblems, setView, user }) {
  const [step,   setStep]   = useState(0);
  const [images, setImages] = useState([]); // array of base64
  const [cat,    setCat]    = useState(null);
  const [form,   setForm]   = useState({ title:"", desc:"", loc:"", priority:"medium" });
  const [aiTip,     setAiTip]     = useState("");
  const [aiLoad,    setAiLoad]    = useState(false);
  const [submitting,setSubmitting] = useState(false);
  const [done,      setDone]      = useState(false);
  const [error,     setError]     = useState("");
  const fileRef = useRef();

  const catObj = CATEGORIES.find(c=>c.id===cat);

  const handleFiles = (files) => {
    const remaining = MAX_PHOTOS - images.length;
    const toProcess = Array.from(files).slice(0, remaining);
    toProcess.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => setImages(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => setImages(prev => prev.filter((_,i) => i !== idx));

  const getAI = async (desc, category) => {
    if (desc.length < 12) return;
    setAiLoad(true); setAiTip("");
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{role:"user", content:`A community member is reporting a problem. Description: "${desc}". Category: ${category||"unknown"}. Give 1 friendly tip to improve the report and suggest a concise title. JSON only: {"tip":"...","title":"..."}`}]
        })
      });
      const d = await r.json();
      const txt = d.content?.map(b=>b.text||"").join("")||"";
      const parsed = JSON.parse(txt.replace(/```json|```/g,"").trim());
      setAiTip(parsed.tip||"");
      if (!form.title && parsed.title) setForm(f=>({...f,title:parsed.title}));
    } catch { setAiTip(""); }
    setAiLoad(false);
  };

  const submit = async () => {
    if (!form.title || !cat) return;
    setSubmitting(true); setError("");
    try {
      const res = await createProblem({
        title: form.title,
        description: form.desc,
        category: cat,
        location: form.loc,
        priority: form.priority,
        image: images[0] || "",      // first image for backward compat
        images: images,              // all images
        lat: 28.610 + Math.random() * 0.02,
        lng: 77.200 + Math.random() * 0.02,
      });
      setProblems(prev => [res.data, ...prev]);
      setDone(true);
      setTimeout(() => setView("home"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit. Try again.");
    }
    setSubmitting(false);
  };

  const canNext = [true, !!cat, !!form.title, true];

  if (done) return (
    <div className="done-screen">
      <div className="done-icon">✅</div>
      <div className="done-title">SUBMITTED!</div>
      <p style={{color:"var(--soft)",fontSize:13,marginTop:8,fontFamily:"var(--font-body)"}}>
        Your report is saved. The team has been notified.
      </p>
      <div style={{width:200,height:2,background:"var(--border)",margin:"28px auto 0",overflow:"hidden",position:"relative"}}>
        <div style={{position:"absolute",left:0,top:0,height:"100%",background:"var(--lime)",width:"100%",animation:"slideRight 2.5s linear forwards"}}/>
      </div>
    </div>
  );

  return (
    <div className="wizard-wrap">
      <button className="btn-ghost" onClick={()=>step>0?setStep(s=>s-1):setView("home")} style={{padding:"7px 18px",fontSize:11,marginBottom:32}}>← BACK</button>

      {/* STEPS */}
      <div className="wizard-steps">
        {STEPS.map((s,i)=>(
          <div key={i} className="wstep" style={{flex:i<STEPS.length-1?1:"initial"}}>
            <div className={`wstep-num ${i<step?"done":i===step?"active":""}`}>{i<step?"✓":i+1}</div>
            <div className={`wstep-label ${i===step?"active":""}`}>{s.toUpperCase()}</div>
            {i<STEPS.length-1 && <div className={`wstep-line ${i<step?"done":""}`}/>}
          </div>
        ))}
      </div>

      {/* STEP 0: PHOTOS */}
      {step===0 && (
        <div className="wizard-panel">
          <div className="section-label">
            01 — ATTACH PHOTOS
            <span style={{color:"var(--muted)",marginLeft:8}}>
              (OPTIONAL · MAX {MAX_PHOTOS} · {images.length}/{MAX_PHOTOS})
            </span>
          </div>

          {/* PHOTO GRID */}
          {images.length > 0 && (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:8,marginBottom:12}}>
              {images.map((img,i)=>(
                <div key={i} style={{position:"relative",aspectRatio:"1",overflow:"hidden",border:"1px solid var(--lime)66"}}>
                  <img src={img} alt={`photo ${i+1}`} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                  <button onClick={()=>removeImage(i)}
                    style={{position:"absolute",top:4,right:4,background:"rgba(0,0,0,.7)",border:"none",color:"#fff",width:22,height:22,borderRadius:"50%",fontSize:11,cursor:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    ✕
                  </button>
                  {i===0 && <div style={{position:"absolute",bottom:4,left:4,background:"var(--lime)",color:"#000",fontSize:8,padding:"2px 6px",letterSpacing:".1em",fontWeight:700}}>MAIN</div>}
                </div>
              ))}

              {/* ADD MORE BUTTON */}
              {images.length < MAX_PHOTOS && (
                <div onClick={()=>fileRef.current?.click()}
                  style={{aspectRatio:"1",border:"1px dashed var(--muted)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"none",background:"var(--bg3)",transition:"all .2s",gap:6}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--lime)";e.currentTarget.style.background="var(--bg4)"}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--muted)";e.currentTarget.style.background="var(--bg3)"}}>
                  <div style={{fontSize:24}}>+</div>
                  <div style={{fontSize:9,color:"var(--muted)",letterSpacing:".1em"}}>ADD MORE</div>
                </div>
              )}
            </div>
          )}

          {/* UPLOAD ZONE (when no photos) */}
          {images.length === 0 && (
            <div className="card scan upload-zone" onClick={()=>fileRef.current?.click()}>
              <div className="upload-icon">📷</div>
              <div style={{color:"var(--lime)",fontSize:13,letterSpacing:".06em"}}>CLICK TO UPLOAD</div>
              <div style={{color:"var(--muted)",fontSize:11,marginTop:6}}>Upload up to {MAX_PHOTOS} photos · PNG, JPG</div>
            </div>
          )}

          <input ref={fileRef} type="file" accept="image/*" multiple style={{display:"none"}}
            onChange={e=>{ handleFiles(e.target.files); e.target.value=""; }}/>
        </div>
      )}

      {/* STEP 1: CATEGORY */}
      {step===1 && (
        <div className="wizard-panel">
          <div className="section-label">02 — SELECT CATEGORY</div>
          <div className="cat-grid">
            {CATEGORIES.map(c=>(
              <div key={c.id} className={`cat-item ${cat===c.id?"selected":""}`} style={{"--c":c.color}} onClick={()=>setCat(c.id)}>
                <div className="cat-emoji">{c.icon}</div>
                <div className="cat-name">{c.label.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: DETAILS */}
      {step===2 && (
        <div className="wizard-panel">
          <div className="section-label">03 — PROBLEM DETAILS</div>
          <div className="card" style={{padding:18,display:"flex",flexDirection:"column",gap:12}}>
            <input className="input" style={{padding:"12px 14px"}} placeholder="Problem title *" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/>
            <textarea className="input" style={{padding:"12px 14px",minHeight:90,resize:"vertical"}}
              placeholder="Describe what you see in detail…" value={form.desc}
              onChange={e=>setForm(f=>({...f,desc:e.target.value}))}
              onBlur={()=>getAI(form.desc, cat)}/>
            <input className="input" style={{padding:"12px 14px"}} placeholder="📍 Location (street, landmark…)" value={form.loc} onChange={e=>setForm(f=>({...f,loc:e.target.value}))}/>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:10,color:"var(--muted)",letterSpacing:".12em"}}>PRIORITY:</span>
              {["low","medium","high"].map(p=>(
                <button key={p} onClick={()=>setForm(f=>({...f,priority:p}))}
                  style={{padding:"5px 14px",border:`1px solid ${form.priority===p?"var(--lime)":"var(--border)"}`,background:form.priority===p?"rgba(200,241,53,.12)":"var(--bg3)",color:form.priority===p?"var(--lime)":"var(--muted)",fontSize:10,letterSpacing:".1em",cursor:"none",transition:"all .15s"}}>
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          {(aiLoad||aiTip) && (
            <div className="ai-tip">
              <div className="section-label" style={{marginBottom:5}}>✦ AI ASSIST</div>
              {aiLoad ? (
                <div style={{display:"flex",gap:8,alignItems:"center",color:"var(--muted)",fontSize:12}}>
                  <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent"}}/>Analyzing…
                </div>
              ) : <p style={{color:"var(--soft)",fontSize:12,lineHeight:1.6,fontFamily:"var(--font-body)"}}>{aiTip}</p>}
            </div>
          )}
        </div>
      )}

      {/* STEP 3: REVIEW */}
      {step===3 && (
        <div className="wizard-panel">
          <div className="section-label">04 — REVIEW & SUBMIT</div>
          <div className="card" style={{padding:20}}>
            {/* PHOTOS PREVIEW */}
            {images.length > 0 && (
              <div style={{marginBottom:16}}>
                <div style={{fontSize:9,color:"var(--muted)",letterSpacing:".15em",marginBottom:8}}>{images.length} PHOTO{images.length>1?"S":""} ATTACHED</div>
                <div style={{display:"flex",gap:6,overflow:"auto"}}>
                  {images.map((img,i)=>(
                    <img key={i} src={img} alt="" style={{width:70,height:70,objectFit:"cover",border:`1px solid ${i===0?"var(--lime)":"var(--border)"}`,flexShrink:0}}/>
                  ))}
                </div>
              </div>
            )}

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
              {[
                ["CATEGORY", catObj?`${catObj.icon} ${catObj.label}`:"—"],
                ["PRIORITY", form.priority.toUpperCase()],
                ["LOCATION", form.loc||"Not specified"],
                ["PHOTOS",   images.length > 0 ? `${images.length} attached` : "None"],
              ].map(([k,v])=>(
                <div key={k} style={{padding:"9px 11px",background:"var(--bg3)",border:"1px solid var(--border)"}}>
                  <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".15em",marginBottom:2}}>{k}</div>
                  <div style={{fontSize:12}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{padding:"11px 12px",background:"var(--bg3)",border:"1px solid var(--border)",marginBottom:12}}>
              <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".15em",marginBottom:4}}>TITLE</div>
              <div style={{fontSize:14,fontWeight:600}}>{form.title}</div>
            </div>
            {form.desc && (
              <div style={{padding:"11px 12px",background:"var(--bg3)",border:"1px solid var(--border)"}}>
                <div style={{fontSize:8,color:"var(--muted)",letterSpacing:".15em",marginBottom:4}}>DESCRIPTION</div>
                <div style={{fontSize:12,color:"var(--soft)",lineHeight:1.6,fontFamily:"var(--font-body)"}}>{form.desc}</div>
              </div>
            )}
          </div>
          {error && (
            <div style={{marginTop:12,padding:"10px 14px",background:"rgba(255,77,109,.1)",border:"1px solid rgba(255,77,109,.3)",color:"var(--coral)",fontSize:12}}>
              ⚠ {error}
            </div>
          )}
        </div>
      )}

      {/* NAV */}
      <div className="wizard-nav">
        {step < 3 ? (
          <button className="btn-lime" onClick={()=>setStep(s=>s+1)} disabled={!canNext[step]}
            style={{flex:1,padding:"14px",fontSize:12,letterSpacing:".1em",opacity:canNext[step]?1:.45}}>
            {step===2?"REVIEW →":"NEXT →"}
          </button>
        ) : (
          <button className="btn-lime" onClick={submit} disabled={submitting}
            style={{flex:1,padding:"14px",fontSize:12,letterSpacing:".1em"}}>
            {submitting ? (
              <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <div className="spinner" style={{borderColor:"#000",borderTopColor:"transparent"}}/>SUBMITTING…
              </span>
            ) : "🚀 SUBMIT REPORT"}
          </button>
        )}
      </div>
    </div>
  );
}