import { useEffect, useRef } from "react";
import * as m from "motion/react-m";
import { useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

import Spider from "./Spider";

/** The spider lets out thread as its container scrolls past. */
const Thread = () => {
  const trackRef = useRef(null);
  const still = useReducedMotion();
  const height = useMotionValue(0);
  const length = useSpring(60, { stiffness: 80, damping: 14 });
  const threadY = useTransform(() => length.get() - height.get());
  const spiderY = useTransform(() => length.get() - 2);

  useEffect(() => {
    const update = () => {
      const box = trackRef.current.getBoundingClientRect();
      const next = Math.min(Math.max(window.innerHeight * 0.5 - box.top, 60), box.height - 130);
      height.set(box.height);
      if (still) length.jump(next);
      else length.set(next);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [still, height, length]);

  return (
    <div ref={trackRef} aria-hidden='true' className='absolute inset-y-0 left-0 w-14 overflow-hidden sm:w-24'>
      <m.div style={{ y: threadY }} className='absolute inset-x-0 top-0 h-full'>
        <div className='mx-auto h-full w-0.5 bg-ink' />
      </m.div>
      <m.div style={{ y: spiderY }} className='absolute inset-x-0 top-0'>
        <Spider className='-mt-[17%] w-full' />
      </m.div>
    </div>
  );
};

export default Thread;
