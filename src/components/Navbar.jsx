import { navLinks, profile } from "../constants";

const Navbar = () => (
  <header className='sticky top-0 z-20 bg-ink text-white'>
    <nav aria-label='Main' className='shell flex items-center justify-between'>
      <a href='#' className='hidden py-3 font-bold sm:block'>
        {profile.name}
      </a>
      <ul className='flex w-full justify-between font-medium sm:w-auto sm:gap-8'>
        {navLinks.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} className='block py-3 hover:text-orb'>
              {title}
            </a>
          </li>
        ))}
        {profile.resume && (
          <li>
            <a href={profile.resume} target='_blank' rel='noreferrer' className='block py-3 hover:text-orb'>
              Resume
            </a>
          </li>
        )}
      </ul>
    </nav>
  </header>
);

export default Navbar;
