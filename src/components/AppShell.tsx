"use client";

import { HandsfreeProvider } from "./HandsfreeProvider";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Skills } from "./Skills";
import { Projects } from "./Projects";
import { Experience } from "./Experience";
import { Stats } from "./Stats";
import { Education } from "./Education";
import { Contact } from "./Contact";
import { Footer } from "./Footer";

export function AppShell() {
  return (
    <HandsfreeProvider>
      <Header />
      <Hero />
      <Skills />
      <Projects />
      <Experience />
      <Stats />
      <Education />
      <Contact />
      <Footer />
    </HandsfreeProvider>
  );
}
