import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LazyMotion, domAnimation } from "motion/react";

import Navbar from "./components/Navbar";
import Thread from "./components/Thread";

// Blog pages are plain HTML; only the nav and the spider on the thread need React.
const mount = (id, element) => {
  const node = document.getElementById(id);
  if (!node) return;
  createRoot(node).render(
    <StrictMode>
      <LazyMotion features={domAnimation} strict>
        {element}
      </LazyMotion>
    </StrictMode>
  );
};

mount("nav", <Navbar page='blog' />);
mount("thread", <Thread />);
