"use client";

import { useEffect, useRef } from "react";

import styles from "./TrustField.module.css";

// The hero's background: requests travel along lanes and reach a trust boundary. Most are checked and allowed
// (green), some are refused (403), and now and then one is waved through to an object it doesn't own: the bug
// this whole site is about. Decorative only, so it's hidden from assistive tech.

type Outcome = "allow" | "deny" | "leak";
interface Packet {
  lane: number;
  x: number;
  speed: number;
  outcome: Outcome;
  state: "fly" | "stop" | "done";
  t: number; // time since the packet reached the gate, in seconds
}
interface Mark {
  x: number;
  y: number;
  text: string;
  color: string;
  t: number;
}

const COLORS = {
  dot: "rgba(150,165,178,0.22)",
  gate: "rgba(124,196,212,0.34)",
  fly: [124, 196, 212],
  allow: [140, 201, 163],
  leak: [236, 140, 130],
  deny: [132, 142, 151],
} as const;

const rgba = (c: readonly number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export function TrustField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GAP = 28;
    let w = 0, h = 0, dpr = 1, lanes: number[] = [], gateX = 0;
    let packets: Packet[] = [];
    let marks: Mark[] = [];
    let grid: HTMLCanvasElement | null = null;
    let raf = 0, last = 0, spawnIn = 0, visible = true, running = false;

    const pick = (): Outcome => {
      const r = Math.random();
      return r < 0.1 ? "leak" : r < 0.36 ? "deny" : "allow";
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gateX = Math.round((w < 980 ? 0.62 : 0.5) * w / GAP) * GAP;
      lanes = [];
      for (let y = GAP * 2; y < h - GAP; y += GAP * 2) lanes.push(y);

      // The dot grid never changes, so draw it once.
      grid = document.createElement("canvas");
      grid.width = canvas.width;
      grid.height = canvas.height;
      const g = grid.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = COLORS.dot;
      for (let y = GAP; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) g.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      g.strokeStyle = COLORS.gate;
      g.setLineDash([2, 6]);
      g.beginPath();
      g.moveTo(gateX + 0.5, 0);
      g.lineTo(gateX + 0.5, h);
      g.stroke();
      g.setLineDash([]);
      g.font = "500 9px ui-monospace, Menlo, monospace";
      g.fillStyle = "rgba(124,196,212,0.6)";
      g.fillText("TRUST BOUNDARY", gateX + 8, GAP - 6);
    };

    const spawn = () => {
      if (!lanes.length) return;
      packets.push({
        lane: lanes[Math.floor(Math.random() * lanes.length)],
        x: -40,
        speed: 70 + Math.random() * 70,
        outcome: pick(),
        state: "fly",
        t: 0,
      });
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      if (grid) ctx.drawImage(grid, 0, 0, w, h);

      spawnIn -= dt;
      const max = w < 720 ? 7 : 14;
      if (spawnIn <= 0 && packets.length < max) {
        spawn();
        spawnIn = 0.35 + Math.random() * 0.6;
      }

      for (const p of packets) {
        if (p.state === "fly") {
          p.x += p.speed * dt;
          if (p.x >= gateX && p.t === 0) {
            p.t = 0.0001;
            if (p.outcome === "deny") {
              p.state = "stop";
              p.x = gateX - 2;
              marks.push({ x: gateX, y: p.lane, text: "403", color: "deny", t: 0 });
            } else if (p.outcome === "leak") {
              p.speed *= 1.35;
              marks.push({ x: gateX, y: p.lane, text: "200 · not yours", color: "leak", t: 0 });
            }
          }
          if (p.t > 0) p.t += dt;
          if (p.x > w + 60) p.state = "done";
        } else if (p.state === "stop") {
          p.t += dt;
          if (p.t > 0.9) p.state = "done";
        }

        const past = p.x >= gateX;
        const c = !past ? COLORS.fly : p.outcome === "leak" ? COLORS.leak : p.outcome === "allow" ? COLORS.allow : COLORS.deny;
        const fade = p.state === "stop" ? Math.max(0, 1 - p.t / 0.9) : 1;
        const len = p.outcome === "leak" && past ? 90 : 46;
        const grad = ctx.createLinearGradient(p.x - len, 0, p.x, 0);
        grad.addColorStop(0, rgba(c, 0));
        grad.addColorStop(1, rgba(c, 0.9 * fade));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(p.x - len, p.lane + 0.5);
        ctx.lineTo(p.x, p.lane + 0.5);
        ctx.stroke();
        ctx.fillStyle = rgba(c, 0.95 * fade);
        ctx.beginPath();
        ctx.arc(p.x, p.lane + 0.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      packets = packets.filter((p) => p.state !== "done");

      ctx.font = "500 10px ui-monospace, Menlo, monospace";
      for (const m of marks) {
        m.t += dt;
        const a = m.t < 0.15 ? m.t / 0.15 : Math.max(0, 1 - (m.t - 0.15) / 1.4);
        // A refusal is the check working, so it stays grey; only the leak is red.
        const c = m.color === "leak" ? COLORS.leak : COLORS.deny;
        // ring at the gate
        ctx.strokeStyle = rgba(c, 0.55 * a);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(m.x, m.y + 0.5, 4 + m.t * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgba(c, (m.color === "leak" ? 0.9 : 0.6) * a);
        ctx.fillText(m.text, m.x + 10, m.y - 7);
      }
      marks = marks.filter((m) => m.t < 1.6);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    if (reduce) {
      // A still frame: the boundary, a few requests mid-flight, no movement.
      for (let i = 0; i < 6; i++) spawn();
      packets.forEach((p, i) => (p.x = (w * (i + 1)) / 8));
      draw(0);
    } else {
      // Pre-warm so the first frame isn't empty.
      for (let i = 0; i < 8; i++) {
        spawn();
        packets[i].x = Math.random() * gateX * 0.95;
      }
      start();
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    let rz = 0;
    const onResize = () => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => {
        resize();
        if (reduce) draw(0);
      });
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className={styles.field} aria-hidden="true" />;
}
