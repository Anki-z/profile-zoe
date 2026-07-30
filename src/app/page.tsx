import { Navigation } from "@/components/navigation";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { AIProjects } from "@/components/sections/ai-projects";
import { Experience } from "@/components/sections/experience";
import { Profile } from "@/components/sections/profile";
import { Footer } from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <Navigation />
      <main className="relative z-10">
        <Hero />
        <Projects />
        <AIProjects />
        <Experience />
        <Profile />
      </main>
      <Footer />
    </>
  );
}
