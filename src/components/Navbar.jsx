import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";

import posts from "virtual:posts";

import { navLinks, profile } from "../constants";
import Spider from "./Spider";

const links = navLinks.filter(({ id }) => id !== "blog" || posts.length > 0);

/** The id of the section being read, or "" while the hero is showing. */
const useCurrentSection = (page) => {
  const [current, setCurrent] = useState(page);

  useEffect(() => {
    if (page) return undefined;
    const update = () => {
      const { scrollHeight } = document.documentElement;
      // The last section can be too short to reach the middle of the screen.
      const atEnd = window.scrollY + window.innerHeight >= scrollHeight - 4;
      const passed = links.filter(
        ({ id }) => document.getElementById(id).getBoundingClientRect().top < window.innerHeight * 0.4
      );
      setCurrent((atEnd ? links : passed).at(-1)?.id ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [page]);

  return current;
};

const SAG = 13;
const SPREAD = 170;

// With reduced motion the spider still glides, but without bouncing or swinging.
const LIVELY = { run: { stiffness: 260, damping: 27 }, sink: { stiffness: 170, damping: 16 } };
const CALM = { run: { stiffness: 220, damping: 30 }, sink: { stiffness: 170, damping: 26 } };

/** The bar's lower edge is a silk thread that dips under the spider's weight. */
const barPath = (width, base, x, sag) =>
  `M-4 -4V${base}H${x - SPREAD}` +
  `C${x - SPREAD / 2} ${base} ${x - 26} ${base + sag} ${x} ${base + sag}` +
  `C${x + 26} ${base + sag} ${x + SPREAD / 2} ${base} ${x + SPREAD} ${base}` +
  `H${width + 4}V-4Z`;

/** Pages other than the home page pass the id of the link they belong to. */
const Navbar = ({ page = "" }) => {
  const current = useCurrentSection(page);
  const home = page ? "/" : "";
  const [hovered, setHovered] = useState(null);
  const [visible, setVisible] = useState(false);
  const headerRef = useRef(null);
  const shownRef = useRef(false);
  const still = useReducedMotion();
  const { run, sink } = still ? CALM : LIVELY;
  const target = hovered ?? current;

  const width = useMotionValue(0);
  const base = useMotionValue(0);
  const x = useSpring(0, run);
  const weight = useSpring(0, sink);
  const velocity = useVelocity(x);
  // Running pulls the thread down further, and the spider trails behind it.
  const sag = useTransform(() => {
    const pull = still ? 0 : Math.min(Math.abs(velocity.get()) * 0.012, 18);
    return weight.get() + pull;
  });
  const lean = useTransform(velocity, [-1400, 1400], [-48, 48]);
  const rotate = useSpring(lean, { stiffness: 130, damping: 11 });
  const y = useTransform(() => base.get() + sag.get());
  const bar = useTransform(() => barPath(width.get(), base.get(), x.get(), sag.get()));

  useEffect(() => {
    const header = headerRef.current;
    const place = () => {
      width.set(header.offsetWidth);
      base.set(header.offsetHeight - 2);
      const box = header.querySelector(`[data-nav="${target}"]`).getBoundingClientRect();
      // The name is hidden on phones, so there the spider waits out of sight.
      const shown = box.width > 0;
      if (shown) {
        const centre = box.left + box.width / 2;
        if (!shownRef.current) x.jump(centre);
        else x.set(centre);
      }
      weight.set(shown ? SAG : 0);
      shownRef.current = shown;
      setVisible(shown);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(header);
    document.fonts.ready.then(place);
    return () => observer.disconnect();
  }, [target, base, weight, width, x]);

  const follow = (id) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && setHovered(id),
    onPointerLeave: () => setHovered(null),
    onFocus: (e) => e.currentTarget.matches(":focus-visible") && setHovered(id),
    onBlur: () => setHovered(null),
  });

  return (
    <MotionConfig reducedMotion="never">
      <header ref={headerRef} className='sticky top-0 z-20'>
        <svg aria-hidden='true' className='pointer-events-none absolute inset-0 h-full w-full overflow-visible'>
          <m.path d={bar} fill='#ffc51f' stroke='#14130f' strokeWidth='3' />
        </svg>
        <m.div
          aria-hidden='true'
          className='pointer-events-none absolute left-0 top-0'
          style={{ x, y, rotate: still ? 0 : rotate, originX: 0, originY: 0 }}
          initial={false}
          animate={{ opacity: visible ? 1 : 0 }}
        >
          <div className='-ml-px h-2 w-0.5 bg-ink sm:h-4' />
          <Spider className='-ml-3.5 -mt-[5px] w-7 max-w-none sm:-ml-5 sm:-mt-[7px] sm:w-10' />
        </m.div>
        <nav aria-label='Main' className='shell relative flex items-center justify-between'>
          <a href={home || "#"} data-nav='' {...follow("")} className='hidden py-3 font-display text-xl sm:block'>
            {profile.name}
          </a>
          <ul className='flex w-full justify-between text-[clamp(0.8rem,4vw,1rem)] font-bold sm:w-auto sm:gap-10'>
            {links.map(({ id, title }) => (
              <li key={id}>
                <m.a
                  href={page === id ? `/${id}/` : `${home}#${id}`}
                  data-nav={id}
                  aria-current={current === id ? "location" : undefined}
                  {...follow(id)}
                  className='block py-3.5'
                  initial={false}
                  animate={{ y: target === id ? 6 : 0 }}
                  transition={{ type: "spring", ...sink }}
                >
                  {title}
                </m.a>
              </li>
            ))}
            {profile.resume && (
              <li>
                <a href={profile.resume} target='_blank' rel='noreferrer' className='block py-3.5'>
                  Resume
                </a>
              </li>
            )}
          </ul>
        </nav>
      </header>
    </MotionConfig>
  );
};

export default Navbar;
