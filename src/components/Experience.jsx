import { experiences, internships } from "../constants";
import Thread from "./Thread";

const Experience = () => (
  <section id='experience' className='scroll-mt-[46px] border-y-4 border-ink bg-orb'>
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
