import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

import Spider from "./Spider";

const WIDTH = 800;
const HEIGHT = 450;
const BLIND = 190;
const SHOT = 62; // frames
const FRAME = 1000 / 30;

/** Where the shuttle really is: fast off the racket, then dropping steeply. */
const flight = (frame) => {
  const shot = Math.floor(frame / SHOT);
  const u = (frame % SHOT) / SHOT;
  const along = 80 + 640 * (1 - (1 - u) ** 1.7);
  const height = [250, 170, 215][shot % 3];
  return { x: shot % 2 ? WIDTH - along : along, y: 335 - height * Math.sin(Math.PI * u) };
};

/** A plain constant-acceleration filter: the physics half of TrackMem's memory. */
const remember = (memory, seen) => {
  const { p, v, a, spread } = memory;
  const guess = { x: p.x + v.x + a.x / 2, y: p.y + v.y + a.y / 2 };
  if (!seen) {
    return { p: guess, v: { x: v.x + a.x, y: v.y + a.y }, a, spread: Math.min(spread + 3.2, 130) };
  }
  const speed = { x: seen.x - p.x, y: seen.y - p.y };
  // A jump this big means a racket hit or a lost shuttle, so old motion is no use.
  const jumped = Math.hypot(seen.x - guess.x, seen.y - guess.y) > 25;
  return {
    p: seen,
    v: jumped ? { x: 0, y: 0 } : speed,
    a: jumped ? { x: 0, y: 0 } : { x: a.x * 0.6 + (speed.x - v.x) * 0.4, y: a.y * 0.6 + (speed.y - v.y) * 0.4 },
    spread: Math.max(spread * 0.7, 34),
  };
};

const start = () => ({ p: flight(0), v: { x: 0, y: 0 }, a: { x: 0, y: 0 }, spread: 34 });

/** Readers slide a blind over the shuttle and watch the memory guess behind it. */
const ShuttleDemo = () => {
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(!still);
  const [memoryOn, setMemoryOn] = useState(true);
  const [blind, setBlind] = useState(430);
  const [state, setState] = useState("Sees it");
  const boxRef = useRef(null);
  const shuttleRef = useRef(null);
  const ghostRef = useRef(null);
  const ringRef = useRef(null);
  const simRef = useRef(null);
  const blindRef = useRef(blind);
  const inView = useInView(boxRef, { amount: 0.3 });

  useEffect(() => {
    blindRef.current = blind;
  }, [blind]);

  useEffect(() => {
    simRef.current ??= { frame: 0, memory: start() };
    const sim = simRef.current;
    let request = 0;
    let last = 0;

    const draw = () => {
      const at = flight(sim.frame);
      const next = flight(sim.frame + 0.5);
      const hidden = at.x > blindRef.current && at.x < blindRef.current + BLIND;
      const angle = (Math.atan2(next.y - at.y, next.x - at.x) * 180) / Math.PI;
      const place = `translate(${at.x} ${at.y}) rotate(${angle})`;
      shuttleRef.current.setAttribute("transform", place);
      ghostRef.current.setAttribute("transform", place);
      ghostRef.current.style.opacity = hidden ? 0.45 : 0;
      const { p, spread } = sim.memory;
      ringRef.current.setAttribute("transform", `translate(${p.x} ${p.y})`);
      ringRef.current.firstChild.setAttribute("r", spread);
      ringRef.current.style.opacity = hidden && !memoryOn ? 0 : 1;
      setState(hidden ? (memoryOn ? "Guessing" : "Lost it") : "Sees it");
    };
    const step = () => {
      sim.frame += 1;
      const at = flight(sim.frame);
      const hidden = at.x > blindRef.current && at.x < blindRef.current + BLIND;
      sim.memory = remember(sim.memory, hidden ? null : at);
    };
    const tick = (now) => {
      if (!last || now - last > 200) last = now - FRAME;
      while (now - last >= FRAME) {
        step();
        last += FRAME;
      }
      draw();
      request = requestAnimationFrame(tick);
    };

    draw();
    if (playing && inView) request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, inView, memoryOn]);

  const slide = (e) => {
    if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIDTH - BLIND / 2;
    setBlind(Math.round(Math.min(Math.max(x, 0), WIDTH - BLIND)));
  };
  const grab = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    slide(e);
  };

  const button = "border-4 border-ink px-4 py-1.5 text-base font-bold sm:text-lg";
  return (
    <div ref={boxRef} className='border-4 border-ink bg-white'>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role='img'
        aria-label='A shuttlecock flying back and forth over a court, partly hidden by a blind.'
        className='block w-full cursor-ew-resize touch-pan-y select-none bg-leaf'
        onPointerDown={grab}
        onPointerMove={slide}
      >
        <path d='M0 385H800V450H0Z' fill='#3f8f68' />
        <path d='M0 385H800' stroke='#fff' strokeWidth='5' />
        <path d='M400 270V400M370 280H430' stroke='#fff' strokeWidth='7' />
        <g ref={shuttleRef}>
          <Shuttle fill='#fff' />
        </g>
        <g transform={`translate(${blind} 0)`}>
          <rect width={BLIND} height={HEIGHT} fill='#14130f' />
          <path
            d={`M0 0L${BLIND} 450M${BLIND} 0L0 450M0 225H${BLIND}M${BLIND / 2} 0V450`}
            stroke='#4a473c'
            strokeWidth='3'
          />
          <path
            d='M95 165L120 189L133 225L120 261L95 285L70 261L57 225L70 189ZM95 85L146 128L171 225L146 322L95 365L44 322L19 225L44 128Z'
            fill='none'
            stroke='#4a473c'
            strokeWidth='3'
          />
        </g>
        <g ref={ghostRef} style={{ opacity: 0 }}>
          <Shuttle fill='none' />
        </g>
        <g ref={ringRef}>
          <circle r='34' fill='#ffc51f' fillOpacity='.2' stroke='#ffc51f' strokeWidth='6' strokeDasharray='14 9' />
          <path d='M-9 0H9M0 -9V9' stroke='#ffc51f' strokeWidth='5' />
        </g>
      </svg>
      <div className='flex flex-wrap items-center gap-3 border-t-4 border-ink p-4'>
        <button type='button' onClick={() => setPlaying(!playing)} className={`${button} bg-ink text-white`}>
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type='button'
          aria-pressed={memoryOn}
          onClick={() => setMemoryOn(!memoryOn)}
          className={`${button} ${memoryOn ? "bg-orb" : "bg-white"}`}
        >
          Memory {memoryOn ? "on" : "off"}
        </button>
        <label className='flex min-w-40 flex-1 items-center gap-3 text-base font-bold'>
          Blind
          <input
            type='range'
            min='0'
            max={WIDTH - BLIND}
            value={blind}
            onChange={(e) => setBlind(Number(e.target.value))}
            className='w-full accent-ink'
          />
        </label>
        <p className='flex w-36 items-center gap-2 font-display text-lg'>
          <Spider className='w-6 shrink-0' />
          {state}
        </p>
      </div>
    </div>
  );
};

const Shuttle = ({ fill }) => (
  <g stroke={fill === "none" ? "#fff" : "#14130f"} strokeWidth='4' strokeLinejoin='round'>
    <path d='M-4 -7L-40 -20L-45 0L-40 20L-4 7Z' fill={fill} />
    <path d='M-6 -3L-41 -8M-6 3L-41 8' strokeWidth='2.5' />
    <path d='M-5 -9Q14 -9 14 0Q14 9 -5 9Z' fill={fill === "none" ? "none" : "#ffc51f"} />
  </g>
);

export default ShuttleDemo;
