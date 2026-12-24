import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { Hero } from "./(components)/Hero";
import { ProgramsSection } from "./(components)/ProgramsSection";
import { TutorsSection } from "./(components)/TutorsSection";
import { FaqSection } from "./(components)/FaqSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FBFF] dark:bg-[#071120] selection:bg-sky-500/20">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ProgramsSection />
        <TutorsSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
