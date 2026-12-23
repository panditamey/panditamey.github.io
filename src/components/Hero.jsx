import { useRef } from "react";

import { profile } from "../constants";
import Spider from "./Spider";
import Web from "./Web";

const Hero = () => {
  const hubRef = useRef(null);

  return (
    <section className='relative overflow-hidden border-b-4 border-ink bg-orb'>
      <Web hubRef={hubRef} />
      <div className='shell pointer-events-none relative grid min-h-[min(100svh,860px)] content-end gap-4 pb-12 pt-20 md:grid-cols-[1.35fr_1fr] md:items-center md:content-center md:pb-16'>
        <div className='pointer-events-auto md:order-1'>
          <h1 className='font-display text-[clamp(3.6rem,11.5vw,9rem)] uppercase leading-[0.88]'>
            Amey
            <br />
            Pandit
          </h1>
          <div className='mt-6 max-w-lg border-4 border-ink bg-white p-5 sm:p-6'>
            <p className='text-lg font-medium leading-snug sm:text-xl'>
              I&rsquo;m an AI and full-stack engineer in Mumbai. I train the models, build the
              product around them and keep both running in production.
            </p>
            <div className='mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 font-bold'>
              <a href='#contact' className='button'>
                Get in touch
              </a>
              <a href={profile.linkedin} target='_blank' rel='noreferrer' className='text-link'>
                LinkedIn
              </a>
              <a href={profile.github} target='_blank' rel='noreferrer' className='text-link'>
                GitHub
              </a>
            </div>
          </div>
        </div>
        <div className='order-first flex justify-center md:order-2'>
          <div ref={hubRef}>
            <Spider className='w-40 sm:w-52 md:w-72' />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
