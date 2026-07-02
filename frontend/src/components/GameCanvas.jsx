import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { WORLD_W, WORLD_H } from "@/lib/levels";
import { playSfx, stopSfx, SFX } from "@/lib/sfx";
import { getEquippedSkinId, getSkinById } from "@/lib/skins";

/**
 * GameCanvas – Matter.js physics + custom neon renderer + line drawing.
 * Props:
 *  - level: level object from generateLevel
 *  - onWin({ inkRemaining, stars })
 *  - onLose()
 *  - paused: boolean
 *  - onInkChange(ratio 0..1)
 *  - resetKey: bump to reset scene
 */
export default function GameCanvas({ level, paused, onWin, onLose, onInkChange, resetKey }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const stateRef = useRef({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Equipped skin (may be null if no skin files present)
    const skin = getSkinById(getEquippedSkinId());
    const skinImg = new Image();
    let skinReady = false;
    if (skin?.image) {
      skinImg.onload = () => { skinReady = true; };
      skinImg.onerror = () => { skinReady = false; };
      skinImg.src = skin.image;
    }

    // Reset lifecycle flag on every (re)mount / retry
    stateRef.current.ended = false;

    // High-DPI scaling
    const ctx = canvas.getContext("2d");

    const engine = Matter.Engine.create();
    engine.world.gravity.y = 1.1;
    stateRef.current.engine = engine;

    const walls = [
      Matter.Bodies.rectangle(-40, WORLD_H / 2, 80, WORLD_H * 2, { isStatic: true, label: "wall" }),
      Matter.Bodies.rectangle(WORLD_W + 40, WORLD_H / 2, 80, WORLD_H * 2, { isStatic: true, label: "wall" }),
    ];

    const platforms = level.platforms.map((p) =>
      Matter.Bodies.rectangle(p.x, p.y, p.w, p.h, {
        isStatic: true,
        label: "platform",
        friction: 0,
        frictionStatic: 0,
        render: { fillStyle: "#ffffff" },
      })
    );

    const hazards = level.hazards.map((h) =>
      Matter.Bodies.rectangle(h.x, h.y, h.w, h.h, {
        isStatic: true,
        isSensor: true,
        label: "hazard",
      })
    );

    const ball = Matter.Bodies.circle(level.start.x, level.start.y, level.start.r, {
      restitution: 0.1,
      friction: 0,
      frictionStatic: 0,
      frictionAir: 0,
      density: 0.002,
      label: "ball",
    });

    Matter.Composite.add(engine.world, [...walls, ...platforms, ...hazards, ball]);
    // Give the ball an initial rightward kick — let physics take over from here.
    Matter.Body.setVelocity(ball, { x: 5, y: 0 });

    // Drawing state
    const drawn = []; // { body, length }
    let inkUsed = 0;
    const inkMax = level.ink;
    let drawing = false;
    let lastPoint = null;
    const MIN_SEG = 12;

    // Uniform-scale view (populated each frame in render)
    const view = { scale: 1, offX: 0, offY: 0 };

    const inkRemaining = () => Math.max(0, 1 - inkUsed / inkMax);

    onInkChange && onInkChange(1);

    function toWorld(evt) {
      const rect = canvas.getBoundingClientRect();
      const cx = "touches" in evt ? evt.touches[0].clientX : evt.clientX;
      const cy = "touches" in evt ? evt.touches[0].clientY : evt.clientY;
      // Canvas backing store is in device-pixels; view.* is in device-pixel space.
      const dpr = window.devicePixelRatio || 1;
      const px = (cx - rect.left) * dpr;
      const py = (cy - rect.top) * dpr;
      return { x: (px - view.offX) / view.scale, y: (py - view.offY) / view.scale };
    }

    function addSegment(p1, p2) {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 4) return false;
      const remaining = inkMax - inkUsed;
      if (remaining <= 0) return false;
      const useLen = Math.min(len, remaining);
      const ratio = useLen / len;
      const ex = p1.x + dx * ratio;
      const ey = p1.y + dy * ratio;
      const cx = (p1.x + ex) / 2;
      const cy = (p1.y + ey) / 2;
      const angle = Math.atan2(ey - p1.y, ex - p1.x);
      const body = Matter.Bodies.rectangle(cx, cy, useLen, 8, {
        isStatic: true,
        angle,
        friction: 0,
        frictionStatic: 0,
        label: "ink",
      });
      Matter.Composite.add(engine.world, body);
      drawn.push({ body, length: useLen, p1: { x: p1.x, y: p1.y }, p2: { x: ex, y: ey } });
      inkUsed += useLen;
      onInkChange && onInkChange(inkRemaining());
      return true;
    }

    function handleDown(evt) {
      if (stateRef.current.paused || stateRef.current.ended) return;
      evt.preventDefault();
      if (inkUsed >= inkMax) return;
      drawing = true;
      lastPoint = toWorld(evt);
      playSfx(SFX.draw);
    }
    function handleMove(evt) {
      if (!drawing) return;
      evt.preventDefault();
      const p = toWorld(evt);
      const d = Math.hypot(p.x - lastPoint.x, p.y - lastPoint.y);
      if (d >= MIN_SEG) {
        addSegment(lastPoint, p);
        lastPoint = p;
      }
    }
    function handleUp(evt) {
      if (!drawing) return;
      evt.preventDefault();
      drawing = false;
      lastPoint = null;
      stopSfx(SFX.draw);
    }

    canvas.addEventListener("mousedown", handleDown);
    canvas.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    canvas.addEventListener("touchstart", handleDown, { passive: false });
    canvas.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleUp);

    // Collisions
    let groundedCount = 0;
    let grounded = false;
    let blockedByWall = false; // true when active contact normal is near-vertical
    Matter.Events.on(engine, "beforeUpdate", () => {
      blockedByWall = false;
    });
    Matter.Events.on(engine, "collisionActive", (e) => {
      for (const pair of e.pairs) {
        const labels = [pair.bodyA.label, pair.bodyB.label];
        if (labels.includes("ball") && (labels.includes("platform") || labels.includes("ink") || labels.includes("wall"))) {
          // |normal.x| ≈ 1 means the contact surface is (near-)vertical → a wall
          const nx = Math.abs(pair.collision.normal.x);
          if (nx > 0.85) blockedByWall = true;
        }
      }
    });
    Matter.Events.on(engine, "collisionStart", (e) => {
      for (const pair of e.pairs) {
        const labels = [pair.bodyA.label, pair.bodyB.label];
        if (labels.includes("ball")) {
          if (labels.includes("hazard")) {
            endGame(false);
          } else if (labels.includes("platform") || labels.includes("ink")) {
            groundedCount += 1;
            grounded = groundedCount > 0;
          }
        }
      }
    });
    Matter.Events.on(engine, "collisionEnd", (e) => {
      for (const pair of e.pairs) {
        const labels = [pair.bodyA.label, pair.bodyB.label];
        if (labels.includes("ball") && (labels.includes("platform") || labels.includes("ink"))) {
          groundedCount = Math.max(0, groundedCount - 1);
          grounded = groundedCount > 0;
        }
      }
    });

    // Game loop
    let raf = 0;
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    // Stuck detection
    let stuckPos = { x: ball.position.x, y: ball.position.y };
    let stuckFrames = 0;
    const STUCK_LIMIT = 60; // ~1s at 60fps
    const STUCK_EPS = 2.5;

    function endGame(won) {
      if (stateRef.current.ended) return;
      stateRef.current.ended = true;
      const remaining = inkRemaining();
      if (won) {
        let stars = 1;
        if (remaining > 0.33) stars = 2;
        if (remaining > 0.66) stars = 3;
        onWin && onWin({ inkRemaining: remaining, stars });
      } else {
        onLose && onLose();
      }
    }

    function resizeCanvas() {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    setReady(true);

    function render() {
      raf = requestAnimationFrame(render);

      // (ball propulsion handled below via the grounded-check applyForce)

      // Preserve forward momentum: while grounded and NOT pressed against a
      // near-vertical wall, keep horizontal speed at or above the target.
      // This makes ramps not sap momentum — only a real wall (≥ ~90°) blocks.
      if (!stateRef.current.ended && !stateRef.current.paused) {
        const TARGET_VX = 4.5;
        if (grounded && !blockedByWall && ball.velocity.x < TARGET_VX) {
          Matter.Body.setVelocity(ball, { x: TARGET_VX, y: ball.velocity.y });
        }
        // Cap runaway speed on steep downhills so control stays sane.
        if (ball.velocity.x > 12) {
          Matter.Body.setVelocity(ball, { x: 12, y: ball.velocity.y });
        }
      }

      // Lose if ball falls out
      if (!stateRef.current.ended && ball.position.y > WORLD_H + 120) {
        endGame(false);
      }

      // Stuck detection – if ball barely moves for STUCK_LIMIT frames, respawn/lose
      if (!stateRef.current.ended && !stateRef.current.paused) {
        const dxs = ball.position.x - stuckPos.x;
        const dys = ball.position.y - stuckPos.y;
        if (Math.hypot(dxs, dys) < STUCK_EPS) {
          stuckFrames += 1;
          if (stuckFrames > STUCK_LIMIT) {
            endGame(false);
          }
        } else {
          stuckFrames = 0;
          stuckPos = { x: ball.position.x, y: ball.position.y };
        }
      }
      // Win if ball reaches goal proximity
      if (!stateRef.current.ended) {
        const dx = ball.position.x - level.goal.x;
        const dy = ball.position.y - level.goal.y;
        if (Math.hypot(dx, dy) < level.goal.r + level.start.r + 20 && ball.position.x > level.goal.x - 80) {
          endGame(true);
        }
      }

      // Draw
      const w = canvas.width;
      const h = canvas.height;
      // Uniform scale + letterbox so ball stays circular regardless of viewport aspect
      const scale = Math.min(w / WORLD_W, h / WORLD_H);
      const offX = (w - WORLD_W * scale) / 2;
      const offY = (h - WORLD_H * scale) / 2;
      view.scale = scale;
      view.offX = offX;
      view.offY = offY;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Background gradient (fills full canvas, including letterbox bars)
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#050505");
      grad.addColorStop(1, "#0a0a12");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Grid (drawn in world coords using uniform scale)
      ctx.setTransform(scale, 0, 0, scale, offX, offY);
      ctx.strokeStyle = "rgba(0,240,255,0.06)";
      ctx.lineWidth = 1 / scale;
      for (let x = 0; x <= WORLD_W; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke();
      }
      for (let y = 0; y <= WORLD_H; y += 80) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke();
      }

      // Platforms
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.shadowColor = "rgba(255,255,255,0.4)";
      ctx.shadowBlur = 8;
      for (const p of level.platforms) {
        ctx.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
      }
      ctx.shadowBlur = 0;

      // Hazards (pink spikes)
      ctx.fillStyle = "#FF003C";
      ctx.shadowColor = "#FF003C";
      ctx.shadowBlur = 16;
      for (const h of level.hazards) {
        const x = h.x, y = h.y, hw = h.w / 2, hh = h.h / 2;
        // Draw as triangles for spike look
        ctx.beginPath();
        const spikes = Math.max(2, Math.round(h.w / 20));
        const step2 = h.w / spikes;
        for (let i = 0; i < spikes; i++) {
          const sx1 = x - hw + i * step2;
          ctx.moveTo(sx1, y + hh);
          ctx.lineTo(sx1 + step2 / 2, y - hh);
          ctx.lineTo(sx1 + step2, y + hh);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Goal ring
      const g = level.goal;
      ctx.strokeStyle = "#FFE600";
      ctx.shadowColor = "#FFE600";
      ctx.shadowBlur = 24;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,230,0,0.15)";
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Drawn ink lines
      ctx.strokeStyle = "#39FF14";
      ctx.shadowColor = "#39FF14";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (const seg of drawn) {
        ctx.beginPath();
        ctx.moveTo(seg.p1.x, seg.p1.y);
        ctx.lineTo(seg.p2.x, seg.p2.y);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // Ball (uses equipped skin — image if present, else plain cyan fallback)
      const b = ball.position;
      const r = level.start.r;
      const glowColor = skin?.glow || "#00F0FF";
      const fillColor = skin?.color || "#00F0FF";
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 30;
      if (skinReady) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(skinImg, b.x - r, b.y - r, r * 2, r * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (!skinReady) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.arc(b.x - r * 0.3, b.y - r * 0.3, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    render();

    return () => {
      cancelAnimationFrame(raf);
      Matter.Runner.stop(runner);
      Matter.World.clear(engine.world);
      Matter.Engine.clear(engine);
      canvas.removeEventListener("mousedown", handleDown);
      canvas.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
      canvas.removeEventListener("touchstart", handleDown);
      canvas.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleUp);
      window.removeEventListener("resize", resizeCanvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, resetKey]);

  // Pause handling — freeze all physics via timeScale
  useEffect(() => {
    stateRef.current.paused = paused;
    const eng = stateRef.current.engine;
    if (eng) eng.timing.timeScale = paused ? 0 : 1;
  }, [paused]);

  return (
    <div ref={wrapperRef} className="absolute inset-0 no-select">
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="w-full h-full cursor-crosshair"
      />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-white/50 font-mono">
          Loading engine…
        </div>
      )}
    </div>
  );
}
