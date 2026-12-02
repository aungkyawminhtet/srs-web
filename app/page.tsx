import { Navbar } from "@/components/home/Navbar";
import { Hero } from "@/components/home/Hero";
import { ProgramsSection } from "@/components/home/ProgramsSection";
import { TutorsSection } from "@/components/home/TutorsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { Footer } from "@/components/home/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/60 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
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
