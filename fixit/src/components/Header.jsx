import { useState } from "react";
import ThemeToggle from "./ThemeToggle";
import Notifications from "./Notifications";

export default function Header({ view, setView, pendingCount, user, onLogout, theme, setTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id:"home",        label:"🏠 Home",    roles:["user","admin"] },
    { id:"report",      label:"📸 Report",  roles:["user","admin"] },
    { id:"leaderboard", label:"🏆 Leaders", roles:["user","admin"] },
    { id:"admin",       label:"⚡ Admin",   roles:["admin"]        },
    { id:"profile",     label:"👤 Profile", roles:["user","admin"] },
  ].filter(v => v.roles.includes(user?.role));

  const handleNav = (id) => { setView(id); setMenuOpen(false); };

  return (
    <>
      {/* TICKER */}
      <div className="ticker">
        <div className="ticker-inner">
          {Array(4).fill("◆ REPORT A PROBLEM  ◆ GET IT FIXED  ◆ COMMUNITY FIRST  ◆ REAL-TIME AI TRIAGE  ◆ FIXIT PLATFORM  ◆ STATUS TRACKING  ").map((t,i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      {/* HEADER */}
      {/* position:relative so the Notifications dropdown (position:absolute) is clipped
          to the header stacking context but NOT to overflow:hidden */}
      <header className="header" style={{ position: "sticky", overflow: "visible" }}>
        <div className="header-inner">
          {/* LOGO */}
          <div className="logo" onClick={() => handleNav("home")}>
            <div className="logo-box">🛠</div>
            <div>
              <div className="logo-text">FIX<span>IT</span></div>
              <div className="logo-sub">COMMUNITY PROBLEM SOLVER</div>
            </div>
          </div>

          {/* DESKTOP NAV + RIGHT CONTROLS */}
          {/* overflow:visible here so the Notifications dropdown is not clipped */}
          <div className="header-right" style={{ display:"flex", alignItems:"center", gap:6, overflow:"visible" }}>
            <nav className="nav" style={{ display:"flex" }}>
              {navItems.map(v => (
                <button key={v.id} className={`nav-btn ${view===v.id?"active":""}`} onClick={() => handleNav(v.id)} style={{ position:"relative" }}>
                  <span className="label">{v.label}</span>
                  {v.id==="admin" && pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
                </button>
              ))}
            </nav>

            <Notifications user={user} />
            <ThemeToggle theme={theme} setTheme={setTheme} />

            {/* USER */}
            <div className="user-info">
              <div>
                <div className="user-name">{user?.name}</div>
                <div className="user-role" style={{ color:user?.role==="admin"?"var(--lime)":"var(--muted)" }}>{user?.role?.toUpperCase()}</div>
              </div>
              <div className="user-avatar" onClick={() => handleNav("profile")}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <button className="btn-ghost" onClick={onLogout} style={{ padding:"5px 10px", fontSize:9, letterSpacing:".1em" }}>EXIT</button>
            </div>

            {/* HAMBURGER - mobile only */}
            <button onClick={() => setMenuOpen(!menuOpen)}
              style={{ display:"none", background:"none", border:"1px solid var(--border)", color:"var(--soft)", padding:"6px 10px", fontSize:16, cursor:"none", transition:"all .2s", flexShrink:0 }}
              className="hamburger-btn">
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* MOBILE DROPDOWN MENU */}
        {menuOpen && (
          <div style={{ background:"var(--bg2)", borderTop:"1px solid var(--border)", padding:"12px", display:"flex", flexDirection:"column", gap:4, animation:"fadeDown .2s ease" }}>
            {navItems.map(v => (
              <button key={v.id} onClick={() => handleNav(v.id)}
                style={{ padding:"12px 16px", background:view===v.id?"var(--lime)":"var(--bg3)", color:view===v.id?"#000":"var(--text)", border:"none", fontSize:12, letterSpacing:".1em", cursor:"none", textAlign:"left", transition:"all .15s", position:"relative" }}>
                {v.label}
                {v.id==="admin" && pendingCount > 0 && <span style={{ marginLeft:8, background:"var(--coral)", color:"#fff", borderRadius:"50%", padding:"1px 5px", fontSize:9 }}>{pendingCount}</span>}
              </button>
            ))}
            <div style={{ borderTop:"1px solid var(--border)", paddingTop:10, marginTop:4, display:"flex", gap:8, alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ fontSize:11, color:"var(--soft)" }}>{user?.name} · <span style={{ color:user?.role==="admin"?"var(--lime)":"var(--muted)" }}>{user?.role}</span></div>
              <div style={{ display:"flex", gap:6 }}>
                <ThemeToggle theme={theme} setTheme={setTheme} />
                <button className="btn-ghost" onClick={() => { onLogout(); setMenuOpen(false); }} style={{ padding:"6px 12px", fontSize:10 }}>EXIT</button>
              </div>
            </div>
          </div>
        )}
      </header>

      <style>{`
        @media (max-width: 768px) {
          .hamburger-btn { display: flex !important; }
          .nav { display: none !important; }
          .user-info { display: none !important; }
        }
        @media (max-width: 480px) {
          .hamburger-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}