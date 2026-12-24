"use client";

import React from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ContactHeroCards } from "./(components)/ContactHeroCards";
import { ContactMessageSection } from "./(components)/ContactMessageSection";
import { ContactFaqSection } from "./(components)/ContactFaqSection";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        <section className="pt-12 pb-16 md:pt-16 md:pb-20 bg-[#FBFBFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ContactHeroCards />
            <ContactMessageSection />
          </div>
        </section>

        <ContactFaqSection />
      </main>

      <Footer />
    </div>
  );
}
