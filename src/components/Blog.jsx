import posts from "virtual:posts";

const Blog = () =>
  posts.length > 0 && (
    <section id='blog' className='scroll-mt-[46px] border-t-4 border-ink bg-orb'>
      <div className='shell py-16 sm:py-24'>
        <h2 className='heading'>Blog</h2>
        <ul className='mt-10'>
          {posts.slice(0, 3).map(({ slug, title, description, date, dateLabel, minutes }) => (
            <li key={slug} className='border-t-4 border-ink py-6'>
              <h3 className='max-w-3xl font-display text-2xl leading-tight sm:text-3xl'>
                <a href={`/blog/${slug}/`} className='hover:underline'>
                  {title}
                </a>
              </h3>
              <p className='mt-2 max-w-2xl text-lg leading-snug'>{description}</p>
              <p className='mt-2 font-bold'>
                <time dateTime={date}>{dateLabel}</time>, {minutes} min read
              </p>
            </li>
          ))}
        </ul>
        <a href='/blog/' className='button mt-4'>
          All posts
        </a>
      </div>
    </section>
  );

export default Blog;
