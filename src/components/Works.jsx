import * as m from "motion/react-m";

import { projects } from "../constants";
import { Leaderboard, Microphone, Rally, Tracking, Wicket } from "./PanelArt";

const panels = {
  FlareX: { Art: Leaderboard, shape: "panel-a md:col-span-7" },
  "AI Auto-Commentary": { Art: Microphone, shape: "panel-b md:col-span-5" },
  "AI Auto-Scoring": { Art: Tracking, shape: "panel-c md:col-span-5" },
  CricMate: { Art: Wicket, shape: "panel-d md:col-span-7" },
  TrackMem: { Art: Rally, shape: "md:col-span-12", inner: "lg:grid lg:grid-cols-[7fr_5fr]" },
};

const Works = () => (
  <section id='work' className='shell scroll-mt-[46px] py-16 sm:py-24'>
    <h2 className='heading'>Things I've built</h2>
    <ul className='mt-10 grid gap-y-4 md:grid-cols-12'>
      {projects.map(({ name, context, description, result, link }, i) => {
        const { Art, shape, inner = "" } = panels[name];
        return (
          <m.li
            key={name}
            className={`panel ${shape}`}
            initial={{ y: 70, rotate: i % 2 ? 2 : -2 }}
            whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ type: "spring", stiffness: 90, damping: 15 }}
          >
            <article className={`panel-inner ${inner}`}>
              <Art />
              <div className='panel-text p-5 sm:p-7'>
                <h3 className='font-display text-2xl leading-tight'>{name}</h3>
                <p>{context}</p>
                <p className='mt-3 text-lg leading-snug'>{description}</p>
                <p className='mt-3 font-bold'>{result}</p>
                {link && (
                  <a
                    href={link.href}
                    target='_blank'
                    rel='noreferrer'
                    className='text-link mt-3 inline-block font-bold'
                  >
                    {link.label}
                  </a>
                )}
              </div>
            </article>
          </m.li>
        );
      })}
    </ul>
  </section>
);

export default Works;
