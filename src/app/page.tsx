import { Apply } from "@/components/site/Apply";
import { Coaching } from "@/components/site/Coaching";
import { Difference } from "@/components/site/Difference";
import { Expertise } from "@/components/site/Expertise";
import { FinalCta } from "@/components/site/FinalCta";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Marquee } from "@/components/site/Marquee";
import { Promise as PromiseSection } from "@/components/site/Promise";
import { Results } from "@/components/site/Results";
import { SideEffects } from "@/components/site/SideEffects";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Coaching />
        <Expertise />
        <Difference />
        <Results />
        <SideEffects />
        <PromiseSection />
        <Apply />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
