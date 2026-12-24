import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LazyMotion, domAnimation } from "motion/react";

import Navbar from "./components/Navbar";
import ShuttleDemo from "./components/ShuttleDemo";
import Thread from "./components/Thread";

// Blog pages are plain HTML; React only runs the nav, the thread and any demo.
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
// Posts place this one with <div id="shuttle-demo"></div>.
mount("shuttle-demo", <ShuttleDemo />);
