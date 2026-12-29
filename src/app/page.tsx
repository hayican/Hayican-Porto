import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { WorkSection } from "@/components/sections/WorkSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function HomePage() {
  return (
    <SmoothScrollProvider route="home">
      <main className="relative z-10 overflow-x-clip">
        <HeroSection />
        <AboutSection />
        <WorkSection />
        <ContactSection />
      </main>
    </SmoothScrollProvider>
  );
}
