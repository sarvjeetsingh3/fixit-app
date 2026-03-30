export default function ThemeToggle({ theme, setTheme }) {
  const isDark = theme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      style={{
        background: isDark ? "var(--bg3)" : "#f0f0f0",
        border: `1px solid ${isDark ? "var(--border)" : "#ddd"}`,
        borderRadius: 20,
        padding: "5px 10px",
        display: "flex",
        alignItems: "center",
        gap: 6,
        cursor: "none",
        transition: "all .3s ease",
        fontSize: 11,
        color: isDark ? "var(--soft)" : "#555",
        letterSpacing: ".08em",
        flexShrink: 0,
      }}
    >
      <div style={{
        width: 28, height: 16, borderRadius: 8,
        background: isDark ? "var(--muted)" : "var(--lime)",
        position: "relative", transition: "background .3s",
        flexShrink: 0,
      }}>
        <div style={{
          position: "absolute", top: 2,
          left: isDark ? 2 : 14,
          width: 12, height: 12, borderRadius: "50%",
          background: isDark ? "#555" : "#000",
          transition: "left .3s cubic-bezier(.23,1,.32,1)",
        }}/>
      </div>
      {isDark ? "🌙" : "☀️"}
    </button>
  );
}