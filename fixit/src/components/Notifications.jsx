import { useState, useEffect, useRef } from "react";
import { getProblems, getAnnouncements } from "../api";

const STATUS_COLORS = {
  pending: "#ffe066", reviewing: "#00f5ff",
  "in-progress": "#c8f135", resolved: "#4ade80", rejected: "#ff4d6d",
};
const STATUS_ICONS = {
  pending: "📋", reviewing: "🔍", "in-progress": "⚡", resolved: "✅", rejected: "❌",
};

export default function Notifications({ user }) {
  const [open,   setOpen]   = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef();

  useEffect(() => {
    loadNotifications();
    const t = setInterval(loadNotifications, 20000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const getReadIds = () => {
    try { return JSON.parse(sessionStorage.getItem("fixit_read_notifs") || "[]"); }
    catch { return []; }
  };

  const loadNotifications = async () => {
    const newNotifs = [];

    // Problems — different logic per role
    try {
      const probRes = await getProblems();
      const problems = probRes?.data?.problems || [];

      if (user?.role === "technician") {
        // Technician: show assigned jobs
        problems.slice(0, 8).forEach(p => {
          // Assignment notification
          newNotifs.push({
            id:      `assign-${p._id}`,
            title:   "🔧 New job assigned to you",
            message: p.title,
            time:    p.assignedAt || p.updatedAt || p.createdAt,
            color:   "#a78bfa",
            icon:    "🔧",
          });
          // Status notification if in progress or resolved
          if (p.status === "in-progress" || p.status === "resolved") {
            newNotifs.push({
              id:      `prob-${p._id}`,
              title:   getStatusTitle(p.status),
              message: p.title,
              time:    p.updatedAt || p.createdAt,
              color:   STATUS_COLORS[p.status] || "#c8f135",
              icon:    STATUS_ICONS[p.status]  || "📌",
            });
          }
        });
      } else {
        // User / Admin: show problem status updates
        problems.slice(0, 8).forEach(p => {
          newNotifs.push({
            id:      `prob-${p._id}`,
            title:   getStatusTitle(p.status),
            message: p.title,
            time:    p.updatedAt || p.createdAt,
            color:   STATUS_COLORS[p.status] || "#c8f135",
            icon:    STATUS_ICONS[p.status]  || "📌",
          });
        });
      }
    } catch (err) {
      console.error("Notifications: problems fetch failed", err);
    }

    // Announcements — for users and admins only
    if (user?.role !== "technician") {
      try {
        const annRes = await getAnnouncements();
        const anns = annRes?.data || [];
        anns.slice(0, 3).forEach(a => {
          newNotifs.push({
            id:      `ann-${a._id}`,
            title:   "📢 Announcement",
            message: a.title,
            time:    a.createdAt,
            color:   "#00f5ff",
            icon:    "📢",
          });
        });
      } catch (err) {
        console.error("Notifications: announcements fetch failed", err);
      }
    }

    newNotifs.sort((a, b) => new Date(b.time) - new Date(a.time));
    const readIds  = getReadIds();
    const withRead = newNotifs.map(n => ({ ...n, read: readIds.includes(n.id) }));
    setNotifs(withRead);
    setUnread(withRead.filter(n => !n.read).length);
    setLoaded(true);
  };

  const getStatusTitle = (status) => ({
    pending:       "New report submitted",
    reviewing:     "Report under review",
    "in-progress": "Work in progress",
    resolved:      "Problem resolved! ✅",
    rejected:      "Report rejected",
  }[status] || "Report updated");

  const markAllRead = () => {
    const ids = notifs.map(n => n.id);
    sessionStorage.setItem("fixit_read_notifs", JSON.stringify(ids));
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    setUnread(0);
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs  = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1)  return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hrs < 24)  return `${hrs}h ago`;
    return `${days}d ago`;
  };

  const handleBellClick = (e) => {
    e.stopPropagation();
    setOpen(prev => {
      if (!prev) markAllRead();
      return !prev;
    });
  };

  return (
    <div ref={ref} style={{ position: "relative", zIndex: 200 }}>

      {/* BELL BUTTON */}
      <button
        onClick={handleBellClick}
        style={{
          position: "relative", background: "transparent",
          border: "1px solid var(--border)", padding: "6px 10px",
          color: "var(--soft)", fontSize: 16,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "none", transition: "all .2s", userSelect: "none", lineHeight: 1,
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(200,241,53,.5)"; e.currentTarget.style.color = "var(--lime)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--soft)"; }}
      >
        🔔
        {unread > 0 && (
          <span style={{
            position: "absolute", top: -6, right: -6,
            background: user?.role === "technician" ? "var(--purple)" : "var(--coral)",
            color: "#fff", borderRadius: "50%", width: 16, height: 16,
            fontSize: 8, display: "flex", alignItems: "center",
            justifyContent: "center", fontWeight: 700,
            animation: "popIn .3s ease", pointerEvents: "none",
          }}>
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* DROPDOWN */}
      {open && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            position: "absolute", top: "calc(100% + 8px)", right: 0,
            width: 300, background: "var(--bg2)",
            border: "1px solid var(--border)", zIndex: 9999,
            animation: "fadeDown .2s ease",
            boxShadow: "0 16px 40px rgba(0,0,0,.5)",
          }}
        >
          {/* Header */}
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg3)" }}>
            <div style={{ fontSize: 10, color: user?.role === "technician" ? "var(--purple)" : "var(--lime)", letterSpacing: ".2em" }}>
              ◆ {user?.role === "technician" ? "JOB NOTIFICATIONS" : "NOTIFICATIONS"}
            </div>
            {notifs.length > 0 && (
              <button onClick={markAllRead}
                style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 9, letterSpacing: ".1em", cursor: "none" }}>
                MARK ALL READ
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: 360, overflowY: "auto" }}>
            {!loaded ? (
              <div style={{ padding: "24px", textAlign: "center" }}>
                <div className="spinner" style={{ borderColor: "var(--lime)", borderTopColor: "transparent", margin: "0 auto", width: 16, height: 16 }} />
              </div>
            ) : notifs.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center", color: "var(--muted)", fontSize: 12 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🔕</div>
                <div>{user?.role === "technician" ? "No jobs assigned yet" : "No notifications yet"}</div>
                <div style={{ fontSize: 10, marginTop: 6 }}>
                  {user?.role === "technician" ? "Wait for admin to assign jobs" : "Submit a report to see updates here"}
                </div>
              </div>
            ) : (
              notifs.map((n) => (
                <div key={n.id}
                  style={{
                    padding: "12px 16px", borderBottom: "1px solid var(--border)",
                    background: n.read ? "var(--bg2)" : "var(--bg3)",
                    display: "flex", gap: 10, alignItems: "flex-start",
                    borderLeft: n.read ? "3px solid transparent" : `3px solid ${n.color}`,
                    transition: "background .15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg4)"}
                  onMouseLeave={e => e.currentTarget.style.background = n.read ? "var(--bg2)" : "var(--bg3)"}
                >
                  <div style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{n.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 500, color: n.read ? "var(--soft)" : "var(--text)", marginBottom: 2 }}>{n.title}</div>
                    <div style={{ fontSize: 10, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.message}</div>
                    <div style={{ fontSize: 9, color: "var(--muted)", marginTop: 3 }}>{timeAgo(n.time)}</div>
                  </div>
                  {!n.read && <div style={{ width: 6, height: 6, borderRadius: "50%", background: n.color, flexShrink: 0, marginTop: 4 }} />}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifs.length > 0 && (
            <div style={{ padding: "10px 16px", borderTop: "1px solid var(--border)", textAlign: "center", background: "var(--bg3)" }}>
              <span style={{ fontSize: 9, color: "var(--muted)", letterSpacing: ".1em" }}>
                {notifs.length} TOTAL · {unread} UNREAD
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}