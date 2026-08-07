import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Skills } from "@/components/Skills";
import { Projects } from "@/components/Projects";
import { Experience } from "@/components/Experience";
import { Terminal } from "@/components/Terminal";
import { Stats } from "@/components/Stats";
import { Education } from "@/components/Education";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <Hero />
      <Skills />
      <Projects />
      <Experience />
      <Terminal />
      <Stats />
      <Education />
      <Contact />
      <Footer />
    </>
  );
}
