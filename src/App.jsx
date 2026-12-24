import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

import { About, Blog, Contact, Experience, Hero, Navbar, Works } from "./components";

const App = () => (
  <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main>
        <Hero />
        <Works />
        <Experience />
        <About />
        <Blog />
        <Contact />
      </main>
    </MotionConfig>
  </LazyMotion>
);

export default App;
