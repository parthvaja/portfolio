import { User, Briefcase, FolderOpen, Cpu, Mail } from "lucide-react";
import { NavBar } from "@/components/ui/tubelight-navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

const navItems = [
  { name: "About", url: "#about", icon: User },
  { name: "Experience", url: "#experience", icon: Briefcase },
  { name: "Projects", url: "#projects", icon: FolderOpen },
  { name: "Skills", url: "#skills", icon: Cpu },
  { name: "Contact", url: "#contact", icon: Mail },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <NavBar items={navItems} />
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Contact />
    </div>
  );
};

export default Index;
