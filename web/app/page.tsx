import { ModeProvider } from "@/components/Mode";
import { ScrollDirector } from "@/components/ScrollDirector";
import { Header } from "@/components/Header";
import { Experience } from "@/components/three/Experience";
import { Hero } from "@/components/sections/Hero";
import { Spotlight } from "@/components/sections/Spotlight";
import { Process } from "@/components/sections/Process";
import { Products } from "@/components/sections/Products";
import { WhyUs } from "@/components/sections/WhyUs";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <ModeProvider>
      <Experience />
      <ScrollDirector />
      <Header />
      <main className="relative z-10">
        <Hero />
        <Spotlight />
        <Process />
        <Products />
        <WhyUs />
        <Contact />
      </main>
      <Footer />
    </ModeProvider>
  );
}
