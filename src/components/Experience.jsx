import { useEffect, useRef } from "react";

import { experiences, internships } from "../constants";
import Spider from "./Spider";

/** The spider lets out thread as the section scrolls past. */
const Thread = () => {
  const trackRef = useRef(null);
  const threadRef = useRef(null);
  const spiderRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const box = trackRef.current.getBoundingClientRect();
      const length = Math.min(Math.max(window.innerHeight * 0.5 - box.top, 60), box.height - 130);
      threadRef.current.style.transform = `translateY(${length - box.height}px)`;
      // Overlap slightly so the thread meets the abdomen.
      spiderRef.current.style.transform = `translateY(${length - 2}px)`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={trackRef} aria-hidden='true' className='absolute inset-y-0 left-0 w-14 overflow-hidden sm:w-24'>
      <div ref={threadRef} className='absolute inset-x-0 top-0 h-full'>
        <div className='mx-auto h-full w-0.5 bg-ink' />
      </div>
      <div ref={spiderRef} className='absolute inset-x-0 top-0'>
        <Spider className='-mt-[17%] w-full' />
      </div>
    </div>
  );
};

const Experience = () => (
  <section id='experience' className='scroll-mt-12 border-y-4 border-ink bg-orb'>
    <div className='shell relative'>
      <Thread />
      <div className='py-16 pl-14 sm:py-24 sm:pl-36'>
        <h2 className='heading'>Experience</h2>
        <ol className='mt-12 space-y-14'>
          {experiences.map(({ title, company, place, date, summary, points }) => (
            <li key={company} className='grid gap-x-10 gap-y-3 lg:grid-cols-[1fr_1.7fr]'>
              <div>
                <h3 className='font-display text-xl leading-tight sm:text-2xl'>{company}</h3>
                <p className='mt-2 font-bold'>{date}</p>
                <p>{place}</p>
              </div>
              <div>
                <p className='text-xl font-bold leading-snug'>{title}</p>
                <p className='mt-1 text-lg'>{summary}</p>
                <ul className='mt-4 list-disc space-y-1.5 pl-5 text-lg leading-snug'>
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          <li className='grid gap-x-10 gap-y-3 lg:grid-cols-[1fr_1.7fr]'>
            <h3 className='text-xl font-bold'>Earlier internships</h3>
            <ul className='space-y-1.5 text-lg'>
              {internships.map(({ company, role, date }) => (
                <li key={company}>
                  <strong>{company}</strong>, {role}, {date}
                </li>
              ))}
            </ul>
          </li>
        </ol>
      </div>
    </div>
  </section>
);

export default Experience;
