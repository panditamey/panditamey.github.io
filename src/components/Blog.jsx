import posts from "virtual:posts";

const Blog = () =>
  posts.length > 0 && (
    <section id='blog' className='scroll-mt-[46px] border-t-4 border-ink bg-orb'>
      <div className='shell py-16 sm:py-24'>
        <h2 className='heading'>Blog</h2>
        <ul className='mt-10 space-y-8'>
          {posts.slice(0, 3).map(({ slug, title, description, date, dateLabel, minutes, cover }) => (
            <li key={slug} className='post-card'>
              {cover && (
                <img
                  src={cover}
                  alt=''
                  loading='lazy'
                  className='h-56 w-full border-b-4 border-ink object-cover md:h-full md:border-b-0 md:border-r-4'
                />
              )}
              <div className='p-6 sm:p-9'>
                <h3 className='font-display text-2xl leading-tight sm:text-3xl'>
                  <a href={`/blog/${slug}/`}>{title}</a>
                </h3>
                <p className='mt-3 text-lg leading-snug'>{description}</p>
                <p className='mt-3 font-bold'>
                  <time dateTime={date}>{dateLabel}</time>, {minutes} min read
                </p>
              </div>
            </li>
          ))}
        </ul>
        <a href='/blog/' className='button mt-10'>
          All posts
        </a>
      </div>
    </section>
  );

export default Blog;
