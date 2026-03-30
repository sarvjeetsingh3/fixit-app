import { useEffect, useRef, useState } from "react";

export function Particles() {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    let W, H, pts = [], id;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const cols = ["#c8f135","#ff4d6d","#00f5ff","#a78bfa","#ffe066"];
    for (let i = 0; i < 65; i++) pts.push({
      x:Math.random()*1400, y:Math.random()*900,
      vx:(Math.random()-.5)*.28, vy:(Math.random()-.5)*.28,
      r:Math.random()*1.4+.3, c:cols[i%cols.length], a:Math.random()*.4+.1
    });
    const loop = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0;
        if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = p.c + Math.floor(p.a*255).toString(16).padStart(2,"0");
        ctx.fill();
      });
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.sqrt(dx*dx+dy*dy);
        if(d<110){ ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.strokeStyle=`rgba(200,241,53,${.05*(1-d/110)})`; ctx.lineWidth=.5; ctx.stroke(); }
      }
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize",resize); };
  },[]);
  return <canvas ref={ref} className="particles-canvas" />;
}

export function Counter({ to, dur=700 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let v=0, step=to/(dur/16);
    const t = setInterval(() => {
      v = Math.min(v+step, to); setN(Math.floor(v));
      if(v>=to) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [to]);
  return <>{n}</>;
}

export function StatusPill({ status }) {
  const STATUS = {
    pending:       { label:"Pending",     color:"#ffe066" },
    reviewing:     { label:"Reviewing",   color:"#00f5ff" },
    "in-progress": { label:"In Progress", color:"#c8f135" },
    resolved:      { label:"Resolved",    color:"#4ade80" },
    rejected:      { label:"Rejected",    color:"#ff4d6d" },
  };
  const s = STATUS[status] || STATUS.pending;
  return (
    <span className="pill" style={{border:`1px solid ${s.color}44`,color:s.color,background:`${s.color}10`}}>
      <span className="dot pulse" style={{background:s.color}}/>
      {s.label.toUpperCase()}
    </span>
  );
}