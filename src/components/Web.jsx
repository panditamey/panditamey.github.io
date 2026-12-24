import { useEffect, useRef } from "react";

const SPOKES = 26;
const RINGS = 15;
const REACH = 170;

// Uneven spacing, fixed so the web looks the same on every visit.
const wobble = (n) => Math.sin(n * 12.9898) * 0.5;

/**
 * A web centred on `hubRef` whose threads are pulled towards the pointer, or
 * towards `walker` ({ x, y } motion values) when something is walking on it.
 */
const Web = ({ hubRef, walker, color = "#14130f" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };
    let nodes = [];
    let hub = { x: 0, y: 0 };
    let frame = 0;

    const build = () => {
      const box = canvas.getBoundingClientRect();
      const hubBox = hubRef.current.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = box.width * ratio;
      canvas.height = box.height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      hub = {
        x: hubBox.left - box.left + hubBox.width / 2,
        y: hubBox.top - box.top + hubBox.height / 2,
      };
      const size = Math.hypot(
        Math.max(hub.x, box.width - hub.x),
        Math.max(hub.y, box.height - hub.y)
      );
      nodes = Array.from({ length: SPOKES }, (_, s) => {
        const angle = ((s + wobble(s + 1) * 0.5) / SPOKES) * Math.PI * 2;
        return Array.from({ length: RINGS }, (_, r) => {
          const t = (r + 1 + wobble(s * 7 + r) * 0.22) / RINGS;
          const radius = 24 + size * 1.08 * t ** 1.45;
          return {
            x: hub.x + Math.cos(angle) * radius,
            y: hub.y + Math.sin(angle) * radius,
            dx: 0,
            dy: 0,
            vx: 0,
            vy: 0,
          };
        });
      });
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      nodes.forEach((spoke, s) => {
        ctx.moveTo(hub.x, hub.y);
        spoke.forEach((n) => ctx.lineTo(n.x + n.dx, n.y + n.dy));
        const next = nodes[(s + 1) % SPOKES];
        spoke.forEach((a, r) => {
          const b = next[r];
          const ax = a.x + a.dx;
          const ay = a.y + a.dy;
          const bx = b.x + b.dx;
          const by = b.y + b.dy;
          // Threads sag towards the hub between spokes.
          const mx = (ax + bx) / 2;
          const my = (ay + by) / 2;
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(mx + (hub.x - mx) * 0.1, my + (hub.y - my) * 0.1, bx, by);
        });
      });
      ctx.stroke();
    };

    const step = () => {
      let energy = 0;
      nodes.forEach((spoke) =>
        spoke.forEach((n) => {
          let tx = 0;
          let ty = 0;
          if (pointer.active) {
            const px = pointer.x - n.x;
            const py = pointer.y - n.y;
            const distance = Math.hypot(px, py);
            if (distance < REACH) {
              const pull = (1 - distance / REACH) * 0.55;
              tx = px * pull;
              ty = py * pull;
            }
          }
          n.vx = (n.vx + (tx - n.dx) * 0.14) * 0.84;
          n.vy = (n.vy + (ty - n.dy) * 0.14) * 0.84;
          n.dx += n.vx;
          n.dy += n.vy;
          energy = Math.max(energy, Math.abs(n.vx), Math.abs(n.vy));
        })
      );
      draw();
      // Sleep once the web settles; the next pointer move wakes it.
      frame = energy > 0.02 ? requestAnimationFrame(step) : 0;
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const move = (e) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.active = true;
      wake();
    };
    const leave = () => {
      pointer.active = false;
      wake();
    };

    const area = canvas.parentElement;
    const observer = new ResizeObserver(build);
    observer.observe(canvas);
    const follow = () => {
      pointer.x = walker.x.get();
      pointer.y = walker.y.get();
      pointer.active = true;
      wake();
    };
    const unfollow = walker ? [walker.x.on("change", follow), walker.y.on("change", follow)] : [];
    if (!walker && !still) {
      area.addEventListener("pointermove", move);
      area.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      unfollow.forEach((stop) => stop());
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [hubRef, walker, color]);

  return <canvas ref={canvasRef} aria-hidden='true' className='absolute inset-0 h-full w-full' />;
};

export default Web;
