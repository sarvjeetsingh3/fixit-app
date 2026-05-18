import { useState, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import Header from "./components/Header";
import UserHome from "./components/UserHome";
import ReportWizard from "./components/ReportWizard";
import AdminDashboard from "./components/AdminDashboard";
import LoginPage from "./components/LoginPage";
import ProfilePage from "./components/ProfilePage";
import ReportDetail from "./components/ReportDetail";
import Leaderboard from "./components/Leaderboard";
import UserManagement from "./components/UserManagement";
import TechnicianDashboard from "./components/TechnicianDashboard";
import "./App.css";

function Cursor() {
  const dotRef  = useRef();
  const ringRef = useRef();
  const pos  = useRef({ x:0, y:0 });
  const ring = useRef({ x:0, y:0 });
  const raf  = useRef();
  useEffect(() => {
    const move = (e) => { pos.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", move);
    const onEnter = () => {
      if (dotRef.current)  { dotRef.current.style.width="14px"; dotRef.current.style.height="14px"; }
      if (ringRef.current) { ringRef.current.style.width="56px"; ringRef.current.style.height="56px"; ringRef.current.style.opacity=".8"; }
    };
    const onLeave = () => {
      if (dotRef.current)  { dotRef.current.style.width="8px"; dotRef.current.style.height="8px"; }
      if (ringRef.current) { ringRef.current.style.width="36px"; ringRef.current.style.height="36px"; ringRef.current.style.opacity=".55"; }
    };
    const els = document.querySelectorAll("button,a,input,textarea,.cat-item,.feed-row,.prob-row,.upload-zone,.map-pin-dot");
    els.forEach(el => { el.addEventListener("mouseenter", onEnter); el.addEventListener("mouseleave", onLeave); });
    const loop = () => {
      ring.current.x += (pos.current.x - ring.current.x) * .12;
      ring.current.y += (pos.current.y - ring.current.y) * .12;
      if (dotRef.current)  { dotRef.current.style.left=`${pos.current.x}px`; dotRef.current.style.top=`${pos.current.y}px`; }
      if (ringRef.current) { ringRef.current.style.left=`${ring.current.x}px`; ringRef.current.style.top=`${ring.current.y}px`; }
      raf.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf.current); els.forEach(el => { el.removeEventListener("mouseenter", onEnter); el.removeEventListener("mouseleave", onLeave); }); };
  }, []);
  return (
    <>
      <div ref={dotRef}  className="cursor-dot"  style={{left:0,top:0}} />
      <div ref={ringRef} className="cursor-ring" style={{left:0,top:0}} />
    </>
  );
}

function useRipple() {
  useEffect(() => {
    const handler = (e) => {
      const btn = e.target.closest(".btn-lime,.btn-ghost,.nav-btn");
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(r.width, r.height);
      ripple.style.cssText = `position:absolute;border-radius:50%;background:rgba(200,241,53,.3);width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px;pointer-events:none;animation:ripple .6s linear forwards;transform:scale(0)`;
      btn.style.position="relative"; btn.style.overflow="hidden";
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, []);
}

function PageTransition({ view, children }) {
  const [display, setDisplay] = useState(children);
  const [fading,  setFading]  = useState(false);
  useEffect(() => {
    setFading(true);
    const t = setTimeout(() => { setDisplay(children); setFading(false); }, 150);
    return () => clearTimeout(t);
  }, [view]);
  return (
    <div style={{opacity:fading?0:1,transform:fading?"translateY(10px)":"translateY(0)",transition:"opacity .15s ease,transform .15s ease"}}>
      {display}
    </div>
  );
}

// Get default view based on role
const getDefaultView = (role) => {
  if (role === "admin")      return "admin";
  if (role === "technician") return "technician";
  return "home";
};

export default function App() {
  const { user, logout, loading } = useAuth();
  const [view,       setView]       = useState("home");
  const [problems,   setProblems]   = useState([]);
  const [mounted,    setMounted]    = useState(false);
  const [theme,      setTheme]      = useState(() => localStorage.getItem("fixit_theme") || "dark");
  const [selectedId, setSelectedId] = useState(null);

  useRipple();

  useEffect(() => { setTimeout(() => setMounted(true), 30); }, []);

  useEffect(() => {
    localStorage.setItem("fixit_theme", theme);
    if (theme === "light") {
      document.documentElement.classList.add("light");
      document.body.style.background = "#f4f6f9";
    } else {
      document.documentElement.classList.remove("light");
      document.body.style.background = "#080a0f";
    }
  }, [theme]);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `@keyframes ripple{0%{transform:scale(0);opacity:.6}100%{transform:scale(4);opacity:0}}`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    if (!loading && !user) setView("login");
    if (!loading && user && view === "login") setView(getDefaultView(user.role));
  }, [user, loading]);

  const openReport = (id) => { setSelectedId(id); setView("detail"); };

  if (loading) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"var(--bg)",flexDirection:"column",gap:16}}>
      <div style={{width:40,height:40,background:"var(--lime)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🛠</div>
      <div style={{fontFamily:"var(--font-display)",fontSize:24,color:"var(--lime)",letterSpacing:".1em"}}>LOADING…</div>
      <div className="spinner" style={{borderColor:"var(--lime)",borderTopColor:"transparent",width:20,height:20}}/>
    </div>
  );

  return (
    <div className={`app ${mounted?"mounted":""}`}>
      <Cursor />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {user && (
        <Header
          view={view} setView={setView}
          pendingCount={problems.filter(p=>p.status==="pending").length}
          user={user} onLogout={()=>{ logout(); setView("login"); }}
          theme={theme} setTheme={setTheme}
        />
      )}

      <main className="main-content">
        <PageTransition view={view}>
          {view==="login"      && <LoginPage setView={setView}/>}
          {view==="home"       && user && user.role==="user"  && <UserHome problems={problems} setProblems={setProblems} setView={setView} user={user} onOpenReport={openReport}/>}
          {view==="report"     && user && user.role==="user"  && <ReportWizard problems={problems} setProblems={setProblems} setView={setView} user={user}/>}
          {view==="admin"      && user && user.role==="admin" && <AdminDashboard user={user} setView={setView}/>}
          {view==="technician" && user && user.role==="technician" && <TechnicianDashboard user={user} setView={setView}/>}
          {view==="profile"    && user && <ProfilePage user={user} setView={setView}/>}
          {view==="detail"     && user && <ReportDetail problemId={selectedId} user={user} setView={setView} onBack={()=>setView(getDefaultView(user.role))}/>}
          {view==="leaderboard"&& user && user.role!=="technician" && <Leaderboard user={user} setView={setView}/>}
          {view==="users"      && user && user.role==="admin" && <UserManagement user={user} setView={setView}/>}
        </PageTransition>
      </main>
    </div>
  );
}