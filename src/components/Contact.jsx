import { useEffect, useMemo, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import * as m from "motion/react-m";
import { useInView, useMotionValueEvent, useReducedMotion, useSpring, useVelocity } from "motion/react";

import { profile } from "../constants";
import Spider from "./Spider";
import Web from "./Web";

const { VITE_SERVICE_ID, VITE_TEMPLATE_ID, VITE_PUBLIC_KEY } = import.meta.env;
const canSend = Boolean(VITE_SERVICE_ID && VITE_TEMPLATE_ID && VITE_PUBLIC_KEY);

// How far from the pointer the spider stops: close, but it doesn't bite.
const GAP = 120;

/** A spider that lives at the hub and runs across the web after the pointer. */
const useChase = (areaRef, hubRef) => {
  const still = useReducedMotion();
  const run = still ? { stiffness: 90, damping: 19 } : { stiffness: 120, damping: 15 };
  const x = useSpring(0, run);
  const y = useSpring(-200, run);
  const rotate = useSpring(0, { stiffness: 160, damping: still ? 26 : 17 });
  const inView = useInView(areaRef, { amount: 0.35 });

  useEffect(() => {
    const area = areaRef.current;
    let awake = false;

    // Turn the short way round; the drawing faces down, which is 90 degrees.
    const turn = (degrees) => {
      const now = rotate.get();
      rotate.set(now + ((((degrees - now) % 360) + 540) % 360) - 180);
    };
    const goHome = () => {
      const box = area.getBoundingClientRect();
      const hub = hubRef.current.getBoundingClientRect();
      const home = { x: hub.left - box.left, y: hub.top - box.top };
      if (!awake) x.jump(home.x);
      awake = true;
      x.set(home.x);
      y.set(home.y);
      turn(0);
    };
    const chase = (clientX, clientY) => {
      const box = area.getBoundingClientRect();
      const px = clientX - box.left;
      const py = clientY - box.top;
      const dx = px - x.get();
      const dy = py - y.get();
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return;
      turn((Math.atan2(dy, dx) * 180) / Math.PI - 90);
      if (distance > GAP) {
        x.set(px - (dx / distance) * GAP);
        y.set(py - (dy / distance) * GAP);
      }
    };
    const onPointer = (e) => chase(e.clientX, e.clientY);
    // Lifting a finger also counts as leaving, so only a mouse sends it home.
    const onLeave = (e) => e.pointerType === "mouse" && goHome();
    const onFocus = (e) => {
      if (!e.target.matches(":focus-visible")) return;
      const box = e.target.getBoundingClientRect();
      chase(box.right, box.top + box.height / 2);
    };

    if (!inView) return undefined;
    goHome();
    const observer = new ResizeObserver(goHome);
    observer.observe(area);
    area.addEventListener("pointermove", onPointer);
    area.addEventListener("pointerdown", onPointer);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      area.removeEventListener("pointermove", onPointer);
      area.removeEventListener("pointerdown", onPointer);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("focusin", onFocus);
    };
  }, [areaRef, hubRef, inView, rotate, x, y]);

  return useMemo(() => ({ x, y, rotate }), [x, y, rotate]);
};

const slab = "inline-block border-4 border-ink font-bold text-ink shadow-[6px_6px_0_#14130f]";
const grab = { whileHover: { scale: 1.06, rotate: 0 }, whileTap: { scale: 0.96 } };

const emptyForm = { name: "", email: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("idle");
  const areaRef = useRef(null);
  const hubRef = useRef(null);
  const spiderRef = useRef(null);
  const spider = useChase(areaRef, hubRef);
  const vx = useVelocity(spider.x);
  const vy = useVelocity(spider.y);

  const scuttle = () => {
    spiderRef.current.dataset.running = Math.hypot(vx.get(), vy.get()) > 60;
  };
  useMotionValueEvent(vx, "change", scuttle);
  useMotionValueEvent(vy, "change", scuttle);

  const handleChange = ({ target: { name, value } }) => setForm({ ...form, [name]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    try {
      await emailjs.send(
        VITE_SERVICE_ID,
        VITE_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: "Amey",
          from_email: form.email,
          to_email: profile.email,
          message: form.message,
        },
        VITE_PUBLIC_KEY
      );
      setForm(emptyForm);
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  return (
    <section id='contact' ref={areaRef} className='contact relative -mt-11 overflow-hidden bg-leaf text-white'>
      <Web hubRef={hubRef} walker={spider} color='#79ad93' />
      <div
        ref={hubRef}
        className='absolute bottom-36 left-1/2 h-0 w-0 lg:bottom-auto lg:left-[78%] lg:top-[68%]'
      />
      <m.div
        ref={spiderRef}
        aria-hidden='true'
        className='pointer-events-none absolute left-0 top-0 h-0 w-0'
        style={spider}
      >
        <Spider className='-ml-[70px] -mt-[91px] w-[140px] max-w-none lg:-ml-[100px] lg:-mt-[130px] lg:w-[200px]' />
      </m.div>
      <div className='shell relative pb-80 pt-28 sm:pt-36 lg:pb-32'>
        <m.h2
          className='shout origin-left font-display text-[20vw] sm:text-[13vw] leading-[0.95] lg:text-[8.5rem]'
          initial={{ scale: 0.6, rotate: 5 }}
          whileInView={{ scale: 1, rotate: -4 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 170, damping: 11 }}
        >
          Say hi.
          <span className='block text-orb'>I don't bite.</span>
        </m.h2>
        <address className='mt-14 not-italic'>
          <m.a
            href={`mailto:${profile.email}`}
            className={`${slab} bg-orb px-4 py-3 text-[clamp(1.05rem,5.2vw,1.5rem)] sm:px-7 sm:py-4 sm:text-4xl`}
            style={{ rotate: 2 }}
            {...grab}
          >
            {profile.email}
          </m.a>
          <div className='mt-8 flex flex-wrap items-center gap-5 text-xl'>
            <m.a
              href={profile.linkedin}
              target='_blank'
              rel='noreferrer'
              className={`${slab} bg-white px-5 py-2`}
              style={{ rotate: -3 }}
              {...grab}
            >
              LinkedIn
            </m.a>
            <m.a
              href={profile.github}
              target='_blank'
              rel='noreferrer'
              className={`${slab} bg-white px-5 py-2`}
              style={{ rotate: 3 }}
              {...grab}
            >
              GitHub
            </m.a>
            <span className='bg-ink px-3 py-1 text-lg'>{profile.location}</span>
          </div>
        </address>

        {/* The form needs EmailJS keys at build time; without them, only the links show. */}
        {canSend && (
          <form onSubmit={handleSubmit} className='mt-12 max-w-2xl space-y-5 border-4 border-ink bg-white p-5 text-ink sm:p-8'>
            <label className='block'>
              <span className='mb-2 block font-medium'>Name</span>
              <input
                required
                name='name'
                autoComplete='name'
                value={form.name}
                onChange={handleChange}
                className='field'
              />
            </label>
            <label className='block'>
              <span className='mb-2 block font-medium'>Email</span>
              <input
                required
                type='email'
                name='email'
                autoComplete='email'
                value={form.email}
                onChange={handleChange}
                className='field'
              />
            </label>
            <label className='block'>
              <span className='mb-2 block font-medium'>Message</span>
              <textarea
                required
                rows={5}
                name='message'
                value={form.message}
                onChange={handleChange}
                className='field'
              />
            </label>
            <button type='submit' disabled={status === "sending"} className='button'>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
            <p role='status'>
              {status === "sent" && "Message sent. I'll reply soon."}
              {status === "failed" && `Message not sent. Try again, or email ${profile.email}.`}
            </p>
          </form>
        )}
      </div>
    </section>
  );
};

export default Contact;
