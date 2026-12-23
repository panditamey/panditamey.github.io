import { About, Contact, Experience, Hero, Navbar, Works } from "./components";

const App = () => (
  <>
    <Navbar />
    <main>
      <Hero />
      <Works />
      <Experience />
      <About />
      <Contact />
    </main>
  </>
);

export default App;
