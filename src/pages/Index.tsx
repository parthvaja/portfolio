import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Now from "@/components/Now";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Education from "@/components/Education";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Spotlight from "@/components/Spotlight";

export default function Index() {
  return (
    <div className="min-h-screen bg-bg relative">
      <Cursor />
      <Spotlight />
      <Header />
      <main className="relative z-10">
        <Hero />
        <hr className="border-border max-w-grid mx-auto" />
        <Now />
        <hr className="border-border max-w-grid mx-auto" />
        <Experience />
        <hr className="border-border max-w-grid mx-auto" />
        <Projects />
        <hr className="border-border max-w-grid mx-auto" />
        <Skills />
        <hr className="border-border max-w-grid mx-auto" />
        <Education />
        <hr className="border-border max-w-grid mx-auto" />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
