import { useState } from "react";
import { useAuth } from "../AuthContext";

export default function LoginPage({ setView }) {
  const { login, register } = useAuth();
  const [mode,     setMode]     = useState("login");
  const [form,     setForm]     = useState({ name:"", email:"", password:"", role:"user", adminCode:"" });
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const handle = async () => {
    setError(""); setLoading(true);
    try {
      if (mode === "login") {
        const user = await login(form.email, form.password);
        setView(user.role === "admin" ? "admin" : "home");
      } else {
        const user = await register(form.name, form.email, form.password, form.role, form.adminCode);
        setView(user.role === "admin" ? "admin" : "home");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handle();
  };

  return (
    <div style={{minHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"40px 20px"}}>
      <div className="card scan au" style={{width:"100%",maxWidth:440,padding:0,overflow:"hidden"}}>

        {/* TOP BAR */}
        <div style={{background:"var(--lime)",padding:"14px 24px",display:"flex",alignItems:"center",gap:10}}>
          <div style={{fontFamily:"var(--font-display)",fontSize:22,color:"#000",letterSpacing:".05em"}}>FIXIT</div>
          <div style={{fontSize:10,color:"rgba(0,0,0,.5)",letterSpacing:".15em"}}>
            {mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
          </div>
        </div>

        <div style={{padding:28}}>
          {/* MODE TOGGLE */}
          <div style={{display:"flex",gap:1,marginBottom:28,background:"var(--border)",padding:1}}>
            {["login","register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{flex:1,padding:"9px",background:mode===m?"var(--bg4)":"transparent",color:mode===m?"var(--lime)":"var(--muted)",border:"none",fontSize:10,letterSpacing:".14em",cursor:"none",transition:"all .2s",textTransform:"uppercase"}}>
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:14}}>

            {/* NAME (register only) */}
            {mode === "register" && (
              <div className="af">
                <div className="section-label">NAME</div>
                <input className="input" style={{padding:"12px 14px"}}
                  placeholder="Your full name"
                  value={form.name}
                  onChange={e => setForm(f => ({...f, name:e.target.value}))}
                  onKeyDown={handleKey}
                />
              </div>
            )}

            {/* EMAIL */}
            <div>
              <div className="section-label">EMAIL</div>
              <input className="input" style={{padding:"12px 14px"}}
                placeholder="you@email.com" type="email"
                value={form.email}
                onChange={e => setForm(f => ({...f, email:e.target.value}))}
                onKeyDown={handleKey}
              />
            </div>

            {/* PASSWORD */}
            <div>
              <div className="section-label">PASSWORD</div>
              <div style={{position:"relative"}}>
                <input className="input" style={{padding:"12px 44px 12px 14px"}}
                  placeholder="••••••••"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={e => setForm(f => ({...f, password:e.target.value}))}
                  onKeyDown={handleKey}
                />
                <button onClick={() => setShowPass(!showPass)}
                  style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"var(--muted)",fontSize:16,cursor:"none",padding:4,transition:"color .2s",lineHeight:1}}
                  onMouseEnter={e=>e.currentTarget.style.color="var(--lime)"}
                  onMouseLeave={e=>e.currentTarget.style.color="var(--muted)"}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* ROLE (register only) */}
            {mode === "register" && (
              <div className="af">
                <div className="section-label">ACCOUNT TYPE</div>
                <div style={{display:"flex",gap:6}}>
                  {["user","admin"].map(r => (
                    <button key={r} onClick={() => setForm(f => ({...f, role:r}))}
                      style={{flex:1,padding:"10px",border:`1px solid ${form.role===r?"var(--lime)":"var(--border)"}`,background:form.role===r?"rgba(200,241,53,.1)":"var(--bg3)",color:form.role===r?"var(--lime)":"var(--muted)",fontSize:11,letterSpacing:".1em",cursor:"none",transition:"all .2s",textTransform:"uppercase"}}>
                      {r === "user" ? "👤 User" : "⚡ Admin"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ADMIN CODE (register + admin only) */}
            {mode === "register" && form.role === "admin" && (
              <div className="af">
                <div className="section-label">ADMIN CODE</div>
                <div style={{position:"relative"}}>
                  <input className="input" style={{padding:"12px 44px 12px 14px"}}
                    placeholder="Enter admin secret code"
                    type={showCode ? "text" : "password"}
                    value={form.adminCode}
                    onChange={e => setForm(f => ({...f, adminCode:e.target.value}))}
                    onKeyDown={handleKey}
                  />
                  <button onClick={() => setShowCode(!showCode)}
                    style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"var(--muted)",fontSize:16,cursor:"none",padding:4,transition:"color .2s",lineHeight:1}}
                    onMouseEnter={e=>e.currentTarget.style.color="var(--lime)"}
                    onMouseLeave={e=>e.currentTarget.style.color="var(--muted)"}>
                    {showCode ? "🙈" : "👁"}
                  </button>
                </div>
                <div style={{fontSize:10,color:"var(--muted)",marginTop:4}}>Default code: fixit_admin_123</div>
              </div>
            )}
          </div>

          {/* ERROR */}
          {error && (
            <div style={{marginTop:16,padding:"10px 14px",background:"rgba(255,77,109,.1)",border:"1px solid rgba(255,77,109,.3)",color:"var(--coral)",fontSize:12,animation:"fadeIn .3s ease"}}>
              ⚠ {error}
            </div>
          )}

          {/* SUBMIT */}
          <button className="btn-lime" onClick={handle} disabled={loading}
            style={{width:"100%",padding:"14px",fontSize:12,letterSpacing:".1em",marginTop:20}}>
            {loading ? (
              <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <div className="spinner" style={{borderColor:"#000",borderTopColor:"transparent"}}/>
                {mode === "login" ? "SIGNING IN…" : "CREATING ACCOUNT…"}
              </span>
            ) : mode === "login" ? "→ SIGN IN" : "→ CREATE ACCOUNT"}
          </button>

          {/* SWITCH MODE */}
          <div style={{textAlign:"center",marginTop:16,fontSize:11,color:"var(--muted)"}}>
            {mode === "login" ? "No account? " : "Already have one? "}
            <span onClick={() => { setMode(mode==="login"?"register":"login"); setError(""); }}
              style={{color:"var(--lime)",cursor:"none",textDecoration:"underline"}}>
              {mode === "login" ? "Register here" : "Sign in"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}