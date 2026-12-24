import { awards, education, skills } from "../constants";

const About = () => (
  <section id='skills' className='shell grid scroll-mt-[46px] gap-16 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr]'>
    <div>
      <h2 className='heading'>Skills</h2>
      <dl className='mt-10'>
        {skills.map(({ group, items }) => (
          <div key={group} className='border-t-4 border-ink py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6'>
            <dt className='text-lg font-bold'>{group}</dt>
            <dd className='text-lg leading-snug'>{items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </div>
    <div className='space-y-12 lg:pt-4'>
      <div>
        <h2 className='font-display text-2xl'>Education</h2>
        <ul className='mt-4 space-y-4 text-lg leading-snug'>
          {education.map(({ school, course, date }) => (
            <li key={school}>
              <h3 className='font-bold'>{school}</h3>
              <p>{course}</p>
              <p>{date}</p>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className='font-display text-2xl leading-tight'>Awards at Sportz Interactive</h2>
        <ul className='mt-4 space-y-1.5 text-lg'>
          {awards.map((award) => (
            <li key={award}>{award}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default About;
