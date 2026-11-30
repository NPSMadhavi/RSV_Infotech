import BowlGlow from "../components/BowlGlow";
import Hero from "../components/Hero";
import About from "../components/About";
import Services from "../components/Services";
import WhyChooseUs from "../components/WhyChooseUs";
import Contact from "../components/Contact";

export default function Home() {
  return (
    <>
      <BowlGlow />
      <main className="relative z-[1]">
        <Hero />
        <About />
        <Services />
        <WhyChooseUs />
        <Contact />
      </main>
    </>
  );
}
